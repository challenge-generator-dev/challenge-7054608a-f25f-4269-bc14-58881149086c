import { Logger } from '@nestjs/common';

import { OrderEvent } from '../../domain/models/order-event.model';
import { OrderEventHandlerPort } from '../../domain/ports/order-event-handler.port';
import { KafkaConnectionManager } from './kafka-connection-manager';

const DEFAULT_ORDER_EVENTS_TOPIC = 'orders.events';

export interface KafkaConsumerMessage {
  topic?: string;
  partition?: number;
  message?: {
    offset?: string;
    key?: Buffer | string | null;
    value?: Buffer | string | Uint8Array | null;
    headers?: Record<string, unknown>;
  };
  heartbeat?: () => Promise<void>;
  pause?: () => void;
}

export interface KafkaConsumerSubscription {
  topic: string;
  fromBeginning?: boolean;
}

export interface KafkaConsumerRunOptions {
  autoCommit?: boolean;
  eachMessage?: (payload: KafkaConsumerMessage) => Promise<void>;
}

export interface KafkaConsumerCommitOffset {
  topic: string;
  partition: number;
  offset: string;
}

/**
 * Superficie mínima del consumidor Kafka que necesita el adaptador.
 *
 * Se declara localmente para que las pruebas puedan inyectar un doble sin
 * cargar KafkaJS. Un Consumer de KafkaJS satisface estructuralmente este
 * contrato.
 */
export interface KafkaConsumerClient {
  connect?(): Promise<void>;
  disconnect?(): Promise<void>;
  subscribe(subscription: KafkaConsumerSubscription): Promise<void>;
  run(options: KafkaConsumerRunOptions): Promise<void>;
  commitOffsets?(offsets: KafkaConsumerCommitOffset[]): Promise<void>;
}

export interface KafkaOrderEventConsumerErrorContext {
  kind:
    | 'invalid-payload'
    | 'handler-failure'
    | 'commit-failure'
    | 'stop-failure';
  topic: string;
  partition?: number;
  offset?: string;
  eventId?: string;
  payload?: string;
}

export interface KafkaOrderEventConsumerLogger {
  error(message: string): void;
}

export interface KafkaOrderEventConsumerOptions {
  topic?: string;
  fromBeginning?: boolean;
  autoConnect?: boolean;
  logger?: KafkaOrderEventConsumerLogger;
  onError?: (
    error: unknown,
    context: KafkaOrderEventConsumerErrorContext,
  ) => void;
}

/**
 * Adaptador de entrada que consume eventos de órdenes desde Kafka.
 *
 * El offset solo avanza cuando OrderEventHandler resolvió correctamente. Un
 * payload inválido o un fallo del manejador se reporta y se aísla para que el
 * bucle de consumo siga vivo; la reentrega queda a cargo de la política de
 * offsets y del rebalanceo del grupo.
 */
export class KafkaOrderEventConsumer {
  private readonly client: KafkaConsumerClient | null;
  private readonly connectionManager: KafkaConnectionManager | null;
  private readonly handler: OrderEventHandlerPort;
  private readonly options: KafkaOrderEventConsumerOptions;
  private readonly topic: string;
  private readonly fromBeginning: boolean;
  private readonly autoConnect: boolean;
  private readonly logger: KafkaOrderEventConsumerLogger;
  private started = false;

  constructor(
    client: KafkaConsumerClient,
    handler: OrderEventHandlerPort,
    options?: KafkaOrderEventConsumerOptions | string,
  );
  constructor(
    connectionManager: KafkaConnectionManager,
    handler: OrderEventHandlerPort,
    options?: KafkaOrderEventConsumerOptions | string,
  );
  constructor(
    clientOrManager: KafkaConsumerClient | KafkaConnectionManager,
    handler: OrderEventHandlerPort,
    options: KafkaOrderEventConsumerOptions | string = {},
  ) {
    if (!handler || typeof handler.handle !== 'function') {
      throw new TypeError(
        'KafkaOrderEventConsumer requiere un OrderEventHandler con método handle.',
      );
    }

    const normalized: KafkaOrderEventConsumerOptions =
      typeof options === 'string' ? { topic: options } : options;

    if (isConnectionManager(clientOrManager)) {
      this.connectionManager = clientOrManager;
      this.client = null;
      this.topic = resolveTopic(
        normalized.topic,
        clientOrManager.getRuntimeConfig()?.topic,
      );
    } else {
      this.connectionManager = null;
      this.client = clientOrManager;
      this.topic = resolveTopic(normalized.topic);
    }

    this.handler = handler;
    this.options = normalized;
    this.fromBeginning = normalized.fromBeginning ?? false;
    this.autoConnect =
      normalized.autoConnect ?? this.connectionManager === null;
    this.logger = normalized.logger ?? new Logger('KafkaOrderEventConsumer');
  }

  async start(): Promise<void> {
    if (this.started) {
      return;
    }

    const client = this.resolveClient();
    if (!client) {
      throw new Error(
        'Kafka consumer client is not available. Connect KafkaConnectionManager before starting consumption.',
      );
    }
    if (
      typeof client.subscribe !== 'function' ||
      typeof client.run !== 'function'
    ) {
      throw new Error(
        'Kafka consumer client must implement subscribe() and run().',
      );
    }

    if (this.autoConnect && typeof client.connect === 'function') {
      await client.connect();
    }

    await client.subscribe({
      topic: this.topic,
      fromBeginning: this.fromBeginning,
    });

    await client.run({
      autoCommit: false,
      eachMessage: (payload) => this.consume(payload),
    });

    this.started = true;
  }

  async stop(): Promise<void> {
    this.started = false;
    const client = this.resolveClient();
    if (!client || typeof client.disconnect !== 'function') {
      return;
    }

    try {
      await client.disconnect();
    } catch (error) {
      this.report('stop-failure', error, { topic: this.topic });
    }
  }

  private async consume(payload: KafkaConsumerMessage): Promise<void> {
    const topic = payload.topic ?? this.topic;
    const partition = payload.partition ?? 0;
    const offset = payload.message?.offset;
    const rawText = this.toText(payload.message?.value);

    let event: OrderEvent;
    try {
      if (rawText === null) {
        throw new Error('Kafka message does not contain a decodable value.');
      }
      event = OrderEvent.from(JSON.parse(rawText));
    } catch (error) {
      this.report('invalid-payload', error, {
        topic,
        partition,
        offset,
        payload: rawText ?? undefined,
      });
      return;
    }

    try {
      await this.handler.handle(event);
    } catch (error) {
      this.report('handler-failure', error, {
        topic,
        partition,
        offset,
        eventId: event.eventId,
      });
      return;
    }

    try {
      await this.commit(topic, partition, offset);
    } catch (error) {
      this.report('commit-failure', error, {
        topic,
        partition,
        offset,
        eventId: event.eventId,
      });
    }
  }

  private async commit(
    topic: string,
    partition: number,
    offset: string | undefined,
  ): Promise<void> {
    if (offset === undefined || offset === null || offset === '') {
      return;
    }

    const client = this.resolveClient();
    if (!client || typeof client.commitOffsets !== 'function') {
      return;
    }

    const nextOffset = (BigInt(offset) + 1n).toString();
    await client.commitOffsets([{ topic, partition, offset: nextOffset }]);
  }

  private resolveClient(): KafkaConsumerClient | null {
    if (this.client) {
      return this.client;
    }
    if (!this.connectionManager) {
      return null;
    }

    const managed = this.connectionManager.getConsumerClient();
    return (managed as unknown as KafkaConsumerClient | null) ?? null;
  }

  private toText(value: unknown): string | null {
    if (typeof value === 'string') {
      return value;
    }
    if (Buffer.isBuffer(value)) {
      return value.toString('utf8');
    }
    if (value instanceof Uint8Array) {
      return Buffer.from(value).toString('utf8');
    }
    return null;
  }

  private report(
    kind: KafkaOrderEventConsumerErrorContext['kind'],
    error: unknown,
    context: Omit<KafkaOrderEventConsumerErrorContext, 'kind'>,
  ): void {
    const details: KafkaOrderEventConsumerErrorContext = { kind, ...context };

    if (this.options.onError) {
      try {
        this.options.onError(error, details);
      } catch {
        // El callback de error no debe tumbar el bucle de consumo.
      }
    }

    const reason = error instanceof Error ? error.message : String(error);
    this.logger.error(
      `Kafka consumer ${kind} en ${details.topic}: ${reason}`,
    );
  }
}

function isConnectionManager(
  value: unknown,
): value is KafkaConnectionManager {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<KafkaConnectionManager>;
  return (
    typeof candidate.getConsumerClient === 'function' &&
    typeof candidate.getRuntimeConfig === 'function'
  );
}

function resolveTopic(
  requested: string | undefined,
  fallback?: string,
): string {
  if (typeof requested === 'string' && requested.trim().length > 0) {
    return requested.trim();
  }
  if (typeof fallback === 'string' && fallback.trim().length > 0) {
    return fallback.trim();
  }
  return DEFAULT_ORDER_EVENTS_TOPIC;
}