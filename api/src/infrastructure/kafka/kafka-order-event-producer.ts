// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { OrderEvent } from '../../domain/models/order-event.model';
import { OrderEventPublishError } from '../../domain/models/order-event-publish-error.model';
import { DEFAULT_KAFKA_ORDER_EVENTS_TOPIC } from '../../domain/models/kafka-runtime-config.model';
import type { KafkaConnectionManager } from './kafka-connection-manager';

export interface KafkaProducerMessage {
  key: string;
  value: string;
}

export interface KafkaProducerRecord {
  topic: string;
  messages: KafkaProducerMessage[];
}

/** Contrato mínimo del cliente productor; permite sustituirlo por un doble. */
export interface KafkaProducerClient {
  send(record: KafkaProducerRecord): Promise<unknown>;
  isConnected?: boolean | (() => boolean);
  connected?: boolean;
}

export interface KafkaOrderEventProducerOptions {
  topic?: string;
}

/**
 * Adaptador de salida que publica OrderEvent como mensajes Kafka.
 *
 * Usa orderId como clave para conservar el orden por partición y espera el
 * resultado de send: si el broker responde nack o timeout, el rechazo se
 * propaga y la publicación nunca se considera exitosa.
 */
export class KafkaOrderEventProducer {
  private readonly client: KafkaProducerClient | null;
  private readonly connectionManager: KafkaConnectionManager | null;
  private readonly topic: string;

  constructor(
    client: KafkaProducerClient,
    options?: KafkaOrderEventProducerOptions | string,
  );
  constructor(connectionManager: KafkaConnectionManager);
  constructor(
    clientOrManager: KafkaProducerClient | KafkaConnectionManager,
    options: KafkaOrderEventProducerOptions | string = {},
  ) {
    if (isKafkaConnectionManager(clientOrManager)) {
      this.connectionManager = clientOrManager;
      this.client = null;
      this.topic = resolveTopic(options, readManagerTopic(clientOrManager));
      return;
    }

    if (!isKafkaProducerClient(clientOrManager)) {
      throw new TypeError(
        'KafkaOrderEventProducer requiere un cliente con operación send.',
      );
    }

    this.client = clientOrManager;
    this.connectionManager = null;
    this.topic = resolveTopic(options);
  }

  async publish(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): publish');
  }

  private buildRecord(event: OrderEvent): KafkaProducerRecord {
    throw new Error('TODO(reto): buildRecord');
  }

  private serialize(event: OrderEvent): string {
    throw new Error('TODO(reto): serialize');
  }

  private resolveConnectedClient(event: OrderEvent): KafkaProducerClient {
    throw new Error('TODO(reto): resolveConnectedClient');
  }
}

function isKafkaConnectionManager(
  value: unknown,
): value is KafkaConnectionManager {
  throw new Error('TODO(reto): isKafkaConnectionManager');
}

function isKafkaProducerClient(value: unknown): value is KafkaProducerClient {
  throw new Error('TODO(reto): isKafkaProducerClient');
}

function hasActiveConnection(client: KafkaProducerClient): boolean {
  throw new Error('TODO(reto): hasActiveConnection');
}

function readManagerTopic(
  manager: KafkaConnectionManager,
): string | undefined {
  throw new Error('TODO(reto): readManagerTopic');
}

function resolveTopic(
  options: KafkaOrderEventProducerOptions | string,
  fallbackTopic?: string,
): string {
  throw new Error('TODO(reto): resolveTopic');
}