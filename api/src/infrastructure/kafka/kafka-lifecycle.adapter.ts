import type { KafkaLifecyclePort } from '../../domain/ports/kafka-lifecycle.port';
import type { KafkaConnectionManager } from './kafka-connection-manager';
import type { KafkaOrderEventConsumer } from './kafka-order-event-consumer';
import type { KafkaTopicProvisioner } from './kafka-topic-provisioner';

/**
 * Contrato que cumple estructuralmente este adaptador.
 *
 * Se mantiene como alias para dejar visible la relación con el puerto sin
 * acoplar la infraestructura a una implementación concreta del contrato.
 */
export type KafkaLifecyclePortContract = KafkaLifecyclePort;

export interface KafkaLifecycleLogger {
  log?(message: string): void;
  warn?(message: string): void;
  error?(message: string, trace?: string): void;
}

export interface KafkaLifecycleAdapterDependencies {
  connectionManager?: KafkaConnectionManager;
  kafkaConnectionManager?: KafkaConnectionManager;
  manager?: KafkaConnectionManager;
  topicProvisioner?: KafkaTopicProvisioner | null;
  kafkaTopicProvisioner?: KafkaTopicProvisioner | null;
  provisioner?: KafkaTopicProvisioner | null;
  consumer?: KafkaOrderEventConsumer | null;
  orderEventConsumer?: KafkaOrderEventConsumer | null;
  orderConsumer?: KafkaOrderEventConsumer | null;
  eventConsumer?: KafkaOrderEventConsumer | null;
  logger?: KafkaLifecycleLogger | null;
}

interface ResolvedDependencies {
  connectionManager: KafkaConnectionManager;
  topicProvisioner: KafkaTopicProvisioner | null;
  orderEventConsumer: KafkaOrderEventConsumer | null;
  logger: KafkaLifecycleLogger | null;
}

const TOPIC_PROVISION_METHODS = [
  'ensureTopic',
  'ensureConfiguredTopic',
  'ensureTopicExists',
  'provisionTopic',
  'provisionConfiguredTopic',
  'createTopicIfNotExists',
  'ensureTopics',
  'provisionTopics',
  'provision',
  'createTopicsIfNeeded',
  'createTopic',
  'createTopics',
  'initialize',
  'setup',
] as const;

/**
 * Adaptador de infraestructura que coordina el ciclo de vida de Kafka.
 *
 * El orden es deliberado: primero se abren las conexiones administradas,
 * después se garantiza el topic y finalmente se inicia el consumo. Si alguna
 * etapa falla, se revierten las etapas anteriores y se propaga el error para
 * que la capa de aplicación no anuncie disponibilidad prematuramente.
 */
export class KafkaLifecycleAdapter {
  private readonly connectionManager: KafkaConnectionManager;
  private readonly topicProvisioner: KafkaTopicProvisioner | null;
  private readonly orderEventConsumer: KafkaOrderEventConsumer | null;
  private readonly logger: KafkaLifecycleLogger | null;

  private started = false;
  private consumerStarted = false;
  private operationQueue: Promise<void> = Promise.resolve();

  constructor(dependencies: KafkaLifecycleAdapterDependencies);
  constructor(
    connectionManager: KafkaConnectionManager,
    topicProvisioner?: KafkaTopicProvisioner | null,
    orderEventConsumer?: KafkaOrderEventConsumer | null,
    logger?: KafkaLifecycleLogger | null,
  );
  constructor(
    connectionManager: KafkaConnectionManager,
    orderEventConsumer?: KafkaOrderEventConsumer | null,
    topicProvisioner?: KafkaTopicProvisioner | null,
    logger?: KafkaLifecycleLogger | null,
  );
  constructor(
    first:
      | KafkaLifecycleAdapterDependencies
      | KafkaConnectionManager,
    second?: KafkaTopicProvisioner | KafkaOrderEventConsumer | null,
    third?: KafkaTopicProvisioner | KafkaOrderEventConsumer | null,
    logger?: KafkaLifecycleLogger | null,
  ) {
    const dependencies = resolveDependencies(first, second, third, logger);

    if (!dependencies.connectionManager) {
      throw new TypeError(
        'KafkaLifecycleAdapter requiere un KafkaConnectionManager.',
      );
    }

    this.connectionManager = dependencies.connectionManager;
    this.topicProvisioner = dependencies.topicProvisioner;
    this.orderEventConsumer = dependencies.orderEventConsumer;
    this.logger = dependencies.logger;
  }

  /** Inicia Kafka de forma idempotente y serializada. */
  start(): Promise<void> {
    return this.enqueue(async () => {
      if (this.started) {
        return;
      }
      await this.open();
    });
  }

  /** Detiene primero el consumo y después libera las conexiones. */
  stop(): Promise<void> {
    return this.enqueue(async () => {
      if (!this.started && !this.consumerStarted) {
        if (!this.hasConnectedDependencies()) {
          return;
        }
      }
      await this.closeDependencies();
    });
  }

  connect(): Promise<void> {
    return this.start();
  }

  disconnect(): Promise<void> {
    return this.stop();
  }

  bootstrap(): Promise<void> {
    return this.start();
  }

  shutdown(): Promise<void> {
    return this.stop();
  }

  close(): Promise<void> {
    return this.stop();
  }

  isStarted(): boolean {
    return this.started;
  }

  isRunning(): boolean {
    return this.started;
  }

  isActive(): boolean {
    return this.started;
  }

  isConnected(): boolean {
    const reported = this.readManagerFlag('isConnected');
    return this.started || reported;
  }

  isKafkaConnected(): boolean {
    return this.isConnected();
  }

  isReady(): boolean {
    const reported = this.readManagerFlag('isReady');
    return this.started || reported;
  }

  getTopic(): string | undefined {
    return this.resolveTopic();
  }

  private enqueue(operation: () => Promise<void>): Promise<void> {
    const result = this.operationQueue.then(operation, operation);
    this.operationQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  private async open(): Promise<void> {
    const consumer = this.orderEventConsumer;

    if (!consumer) {
      throw new Error(
        'KafkaLifecycleAdapter requiere un consumidor de eventos de órdenes.',
      );
    }

    let consumerStartAttempted = false;

    try {
      await this.connectionManager.connect();
      await this.provisionTopics();

      consumerStartAttempted = true;
      await consumer.start();

      this.consumerStarted = true;
      this.started = true;
    } catch (error) {
      this.started = false;
      this.consumerStarted = false;

      if (consumerStartAttempted) {
        await this.stopConsumerQuietly();
      }

      await this.disconnectProvisionerQuietly();
      await this.disconnectManagerQuietly();
      this.reportError('Kafka lifecycle startup failed', error);
      throw error;
    }
  }

  private async closeDependencies(): Promise<void> {
    let firstFailure: { value: unknown } | null = null;

    if (this.orderEventConsumer) {
      try {
        await this.orderEventConsumer.stop();
      } catch (error) {
        firstFailure = { value: error };
        this.reportError('Kafka consumer shutdown failed', error);
      }
    }

    const provisionerFailure = await this.disconnectProvisioner();
    if (firstFailure === null && provisionerFailure.failed) {
      firstFailure = { value: provisionerFailure.error };
    }

    const managerFailure = await this.disconnectManager();
    if (firstFailure === null && managerFailure.failed) {
      firstFailure = { value: managerFailure.error };
    }

    this.consumerStarted = false;
    this.started = false;

    if (firstFailure !== null) {
      throw firstFailure.value;
    }
  }

  private async provisionTopics(): Promise<void> {
    if (!this.topicProvisioner) {
      return;
    }

    const provisioner = this.topicProvisioner as unknown;
    if (!isRecord(provisioner)) {
      return;
    }

    const methodName = TOPIC_PROVISION_METHODS.find(
      (candidate) => typeof provisioner[candidate] === 'function',
    );

    if (!methodName) {
      return;
    }

    const method = provisioner[methodName] as (
      ...args: unknown[]
    ) => unknown;
    const topic = this.resolveTopic();
    const args =
      method.length > 0 && topic !== undefined ? [topic] : [];

    await method.apply(this.topicProvisioner, args);
  }

  private resolveTopic(): string | undefined {
    const manager = this.connectionManager as unknown as {
      getRuntimeConfig?: () => { topic?: unknown };
    };

    if (typeof manager.getRuntimeConfig !== 'function') {
      return undefined;
    }

    try {
      const config = manager.getRuntimeConfig();
      const topic = config?.topic;
      return typeof topic === 'string' && topic.trim().length > 0
        ? topic
        : undefined;
    } catch {
      return undefined;
    }
  }

  private readManagerFlag(
    method: 'isConnected' | 'isReady' | 'isAvailable',
  ): boolean {
    const candidate = this.connectionManager as unknown as Record<
      string,
      unknown
    >;
    const reader = candidate[method];

    if (typeof reader !== 'function') {
      return false;
    }

    try {
      return (reader as () => unknown).call(this.connectionManager) === true;
    } catch {
      return false;
    }
  }

  private hasConnectedDependencies(): boolean {
    return (
      this.readManagerFlag('isConnected') ||
      this.readManagerFlag('isAvailable')
    );
  }

  private async stopConsumerQuietly(): Promise<void> {
    if (!this.orderEventConsumer) {
      return;
    }

    try {
      await this.orderEventConsumer.stop();
    } catch (error) {
      this.reportError(
        'Kafka consumer rollback failed; continuing shutdown',
        error,
      );
    }
  }

  private async disconnectProvisionerQuietly(): Promise<void> {
    await this.disconnectProvisioner();
  }

  private async disconnectManagerQuietly(): Promise<void> {
    await this.disconnectManager();
  }

  private async disconnectProvisioner(): Promise<{
    failed: boolean;
    error?: unknown;
  }> {
    if (!this.topicProvisioner) {
      return { failed: false };
    }

    const provisioner = this.topicProvisioner as unknown;
    if (!isRecord(provisioner)) {
      return { failed: false };
    }

    const methodName = ['disconnect', 'close', 'dispose'].find(
      (candidate) => typeof provisioner[candidate] === 'function',
    );

    if (!methodName) {
      return { failed: false };
    }

    try {
      const method = provisioner[methodName] as () => unknown;
      await method.call(this.topicProvisioner);
      return { failed: false };
    } catch (error) {
      this.reportError('Kafka topic provisioner shutdown failed', error);
      return { failed: true, error };
    }
  }

  private async disconnectManager(): Promise<{
    failed: boolean;
    error?: unknown;
  }> {
    try {
      await this.connectionManager.disconnect();
      return { failed: false };
    } catch (error) {
      this.reportError('Kafka connection manager shutdown failed', error);
      return { failed: true, error };
    }
  }

  private reportError(message: string, error: unknown): void {
    const detail = error instanceof Error ? error.message : String(error);
    const fullMessage = `${message}: ${detail}`;
    const trace = error instanceof Error ? error.stack : undefined;

    if (this.logger?.error) {
      this.logger.error(fullMessage, trace);
      return;
    }

    if (trace) {
      console.error(fullMessage, trace);
    } else {
      console.error(fullMessage);
    }
  }
}

function resolveDependencies(
  first: KafkaLifecycleAdapterDependencies | KafkaConnectionManager,
  second: KafkaTopicProvisioner | KafkaOrderEventConsumer | null | undefined,
  third: KafkaTopicProvisioner | KafkaOrderEventConsumer | null | undefined,
  logger: KafkaLifecycleLogger | null | undefined,
): ResolvedDependencies {
  if (isConnectionManager(first)) {
    let topicProvisioner: KafkaTopicProvisioner | null = null;
    let orderEventConsumer: KafkaOrderEventConsumer | null = null;

    for (const candidate of [second, third]) {
      if (candidate === null || candidate === undefined) {
        continue;
      }

      if (isTopicProvisioner(candidate)) {
        if (topicProvisioner === null) {
          topicProvisioner = candidate;
        } else if (orderEventConsumer === null) {
          orderEventConsumer = candidate as KafkaOrderEventConsumer;
        }
        continue;
      }

      if (isOrderEventConsumer(candidate)) {
        if (orderEventConsumer === null) {
          orderEventConsumer = candidate;
        } else if (topicProvisioner === null) {
          topicProvisioner = candidate as KafkaTopicProvisioner;
        }
        continue;
      }

      if (topicProvisioner === null) {
        topicProvisioner = candidate as KafkaTopicProvisioner;
      } else if (orderEventConsumer === null) {
        orderEventConsumer = candidate as KafkaOrderEventConsumer;
      }
    }

    return {
      connectionManager: first,
      topicProvisioner,
      orderEventConsumer,
      logger: logger ?? null,
    };
  }

  const dependencies = first;
  return {
    connectionManager: (dependencies.connectionManager ??
      dependencies.kafkaConnectionManager ??
      dependencies.manager) as KafkaConnectionManager,
    topicProvisioner:
      dependencies.topicProvisioner ??
      dependencies.kafkaTopicProvisioner ??
      dependencies.provisioner ??
      null,
    orderEventConsumer:
      dependencies.orderEventConsumer ??
      dependencies.consumer ??
      dependencies.orderConsumer ??
      dependencies.eventConsumer ??
      null,
    logger: dependencies.logger ?? logger ?? null,
  };
}

function isConnectionManager(
  value: unknown,
): value is KafkaConnectionManager {
  return (
    isRecord(value) &&
    typeof value.connect === 'function' &&
    typeof value.disconnect === 'function'
  );
}

function isOrderEventConsumer(
  value: unknown,
): value is KafkaOrderEventConsumer {
  if (!isRecord(value)) {
    return false;
  }

  if (constructorName(value) === 'KafkaOrderEventConsumer') {
    return true;
  }

  return (
    typeof value.start === 'function' &&
    typeof value.stop === 'function' &&
    !hasTopicProvisionMethod(value)
  );
}

function isTopicProvisioner(
  value: unknown,
): value is KafkaTopicProvisioner {
  if (!isRecord(value)) {
    return false;
  }

  return (
    constructorName(value) === 'KafkaTopicProvisioner' ||
    hasTopicProvisionMethod(value)
  );
}

function hasTopicProvisionMethod(value: Record<string, unknown>): boolean {
  return TOPIC_PROVISION_METHODS.some(
    (methodName) => typeof value[methodName] === 'function',
  );
}

function constructorName(value: Record<string, unknown>): string {
  const constructor = value.constructor;
  if (typeof constructor !== 'function') {
    return '';
  }
  return typeof constructor.name === 'string' ? constructor.name : '';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export default KafkaLifecycleAdapter;