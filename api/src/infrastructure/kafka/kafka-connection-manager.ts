import { KafkaRuntimeConfig } from '../../domain/models/kafka-runtime-config.model';
import type { KafkaClientFactory } from './kafka-client-factory';

/** Forma mínima de un cliente Kafka que el administrador debe gobernar. */
export interface ManagedKafkaProducer {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
}

export interface ManagedKafkaConsumer {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
}

export interface KafkaConnectionSession {
  producer: ManagedKafkaProducer;
  consumer: ManagedKafkaConsumer;
}

type ManagedKafkaClient = ManagedKafkaProducer | ManagedKafkaConsumer;
type KafkaClientCreator<T extends ManagedKafkaClient> = (
  config?: KafkaRuntimeConfig,
) => T | Promise<T>;

/**
 * Superficie estructural esperada de la fábrica. Se mantiene desacoplada de
 * KafkaJS para que el dominio de conexiones pueda probarse con dobles.
 */
interface KafkaClientFactoryContract {
  createProducer?: KafkaClientCreator<ManagedKafkaProducer>;
  createConsumer?: KafkaClientCreator<ManagedKafkaConsumer>;
  producer?: KafkaClientCreator<ManagedKafkaProducer>;
  consumer?: KafkaClientCreator<ManagedKafkaConsumer>;
  getProducer?: KafkaClientCreator<ManagedKafkaProducer>;
  getConsumer?: KafkaClientCreator<ManagedKafkaConsumer>;
}

export class KafkaConnectionManager {
  private readonly config: KafkaRuntimeConfig;
  private readonly clientFactory: KafkaClientFactory;
  private currentProducer: ManagedKafkaProducer | null = null;
  private currentConsumer: ManagedKafkaConsumer | null = null;
  private connected = false;
  private connecting: Promise<void> | null = null;

  constructor(config: KafkaRuntimeConfig, clientFactory: KafkaClientFactory);
  constructor(clientFactory: KafkaClientFactory, config: KafkaRuntimeConfig);
  constructor(
    configOrFactory: KafkaRuntimeConfig | KafkaClientFactory,
    factoryOrConfig: KafkaClientFactory | KafkaRuntimeConfig,
  ) {
    const firstIsConfig = isRuntimeConfig(configOrFactory);
    const secondIsConfig = isRuntimeConfig(factoryOrConfig);
    const config = firstIsConfig
      ? configOrFactory
      : secondIsConfig
        ? factoryOrConfig
        : null;
    const factory = firstIsConfig
      ? factoryOrConfig
      : secondIsConfig
        ? configOrFactory
        : null;

    if (!config || !factory) {
      throw new TypeError(
        'KafkaConnectionManager requiere una configuración y una fábrica de clientes Kafka.',
      );
    }

    this.config = config as KafkaRuntimeConfig;
    this.clientFactory = factory as KafkaClientFactory;
  }

  /**
   * Abre una única sesión con productor y consumidor. Si el segundo cliente
   * falla, revierte el primero para no dejar conexiones parciales abiertas.
   */
  async connect(): Promise<void> {
    if (this.connected && this.currentProducer && this.currentConsumer) {
      return;
    }
    if (this.connecting) {
      await this.connecting;
      return;
    }

    const attempt = this.openSession();
    this.connecting = attempt;
    try {
      await attempt;
    } finally {
      if (this.connecting === attempt) {
        this.connecting = null;
      }
    }
  }

  /** Libera ambos clientes incluso si uno de los cierres falla. */
  async disconnect(): Promise<void> {
    const producer = this.currentProducer;
    const consumer = this.currentConsumer;
    this.clearSession();

    if (!producer && !consumer) {
      return;
    }

    let firstError: unknown;
    if (consumer) {
      try {
        await consumer.disconnect();
      } catch (error) {
        firstError = error;
      }
    }
    if (producer) {
      try {
        await producer.disconnect();
      } catch (error) {
        firstError = firstError ?? error;
      }
    }

    if (firstError !== undefined) {
      throw firstError;
    }
  }

  isAvailable(): boolean {
    return (
      this.connected &&
      this.currentProducer !== null &&
      this.currentConsumer !== null
    );
  }

  isConnected(): boolean {
    return this.isAvailable();
  }

  isReady(): boolean {
    return this.isAvailable();
  }

  hasActiveSession(): boolean {
    return this.isAvailable();
  }

  getProducer(): ManagedKafkaProducer | null {
    return this.currentProducer;
  }

  getConsumer(): ManagedKafkaConsumer | null {
    return this.currentConsumer;
  }

  getProducerClient(): ManagedKafkaProducer | null {
    return this.currentProducer;
  }

  getConsumerClient(): ManagedKafkaConsumer | null {
    return this.currentConsumer;
  }

  getSession(): KafkaConnectionSession | null {
    if (!this.currentProducer || !this.currentConsumer) {
      return null;
    }
    return { producer: this.currentProducer, consumer: this.currentConsumer };
  }

  getProducerOrThrow(): ManagedKafkaProducer {
    if (!this.currentProducer) {
      throw new Error('Kafka producer is not connected.');
    }
    return this.currentProducer;
  }

  getConsumerOrThrow(): ManagedKafkaConsumer {
    if (!this.currentConsumer) {
      throw new Error('Kafka consumer is not connected.');
    }
    return this.currentConsumer;
  }

  getRuntimeConfig(): KafkaRuntimeConfig {
    return this.config;
  }

  private async openSession(): Promise<void> {
    this.assertValidConfiguration();
    const factory = this
      .clientFactory as unknown as KafkaClientFactoryContract;

    const producer = await this.createProducer(factory);
    let consumer: ManagedKafkaConsumer;
    try {
      consumer = await this.createConsumer(factory);
    } catch (error) {
      await safeDisconnect(producer);
      this.clearSession();
      throw error;
    }

    try {
      await producer.connect();
      await consumer.connect();
    } catch (error) {
      await safeDisconnect(producer);
      await safeDisconnect(consumer);
      this.clearSession();
      throw error;
    }

    this.currentProducer = producer;
    this.currentConsumer = consumer;
    this.connected = true;
  }

  private assertValidConfiguration(): void {
    const clientId =
      typeof this.config?.clientId === 'string'
        ? this.config.clientId.trim()
        : '';
    if (clientId.length === 0) {
      throw new TypeError(
        'Configuración Kafka inválida: clientId es obligatorio.',
      );
    }

    const brokers = Array.isArray(this.config?.brokers)
      ? this.config.brokers.filter(
          (broker) => typeof broker === 'string' && broker.trim().length > 0,
        )
      : [];
    if (brokers.length === 0) {
      throw new TypeError(
        'Configuración Kafka inválida: se requiere al menos un broker.',
      );
    }
  }

  private async createProducer(
    factory: KafkaClientFactoryContract,
  ): Promise<ManagedKafkaProducer> {
    const creator = firstFunction(
      factory.createProducer,
      factory.producer,
      factory.getProducer,
    );
    if (!creator) {
      throw new Error('KafkaClientFactory no expone un creador de productor.');
    }
    const client = await creator.call(factory, this.config);
    assertManagedClient(client, 'productor');
    return client;
  }

  private async createConsumer(
    factory: KafkaClientFactoryContract,
  ): Promise<ManagedKafkaConsumer> {
    const creator = firstFunction(
      factory.createConsumer,
      factory.consumer,
      factory.getConsumer,
    );
    if (!creator) {
      throw new Error('KafkaClientFactory no expone un creador de consumidor.');
    }
    const client = await creator.call(factory, this.config);
    assertManagedClient(client, 'consumidor');
    return client;
  }

  private clearSession(): void {
    this.currentProducer = null;
    this.currentConsumer = null;
    this.connected = false;
  }
}

function isRuntimeConfig(value: unknown): value is KafkaRuntimeConfig {
  if (value instanceof KafkaRuntimeConfig) {
    return true;
  }
  if (!isRecord(value)) {
    return false;
  }
  return 'clientId' in value && 'brokers' in value;
}

function isManagedClient(value: unknown): value is ManagedKafkaClient {
  return (
    isRecord(value) &&
    typeof value.connect === 'function' &&
    typeof value.disconnect === 'function'
  );
}

function assertManagedClient(
  value: unknown,
  label: string,
): asserts value is ManagedKafkaClient {
  if (!isManagedClient(value)) {
    throw new TypeError(
      `KafkaClientFactory devolvió un ${label} sin connect/disconnect.`,
    );
  }
}

function firstFunction<T extends (...args: any[]) => unknown>(
  ...candidates: Array<T | undefined>
): T | undefined {
  return candidates.find(
    (candidate): candidate is T => typeof candidate === 'function',
  );
}

async function safeDisconnect(
  client: ManagedKafkaClient | null,
): Promise<void> {
  if (!client) {
    return;
  }
  try {
    await client.disconnect();
  } catch {
    // El rollback es best-effort: se propaga el error original de conexión.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export default KafkaConnectionManager;