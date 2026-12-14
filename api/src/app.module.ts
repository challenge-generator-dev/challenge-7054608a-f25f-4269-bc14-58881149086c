import { Logger, Module, type Provider } from '@nestjs/common';

import { ApiServer } from './application/api-server';
import { LiveOrderFeed } from './application/live-order-feed';
import { OrderEventPublisher } from './application/order-event-publisher';
import { KafkaRuntimeConfig } from './domain/models/kafka-runtime-config.model';
import {
  ApiRuntimeConfig,
  RuntimeConfig,
  type RuntimeConfigInput,
} from './infrastructure/config/runtime-config';
import { KafkaClientFactory } from './infrastructure/kafka/kafka-client-factory';
import { KafkaConnectionManager } from './infrastructure/kafka/kafka-connection-manager';
import { KafkaLifecycleAdapter } from './infrastructure/kafka/kafka-lifecycle.adapter';
import { KafkaOrderEventConsumer } from './infrastructure/kafka/kafka-order-event-consumer';
import { KafkaOrderEventProducer } from './infrastructure/kafka/kafka-order-event-producer';
import { KafkaTopicProvisioner } from './infrastructure/kafka/kafka-topic-provisioner';
import type { KafkaTopicConfig } from './infrastructure/kafka/kafka-topic.config';

export const KAFKA_TOPIC_CONFIG = Symbol('KAFKA_TOPIC_CONFIG');

type Constructor<T> = new (...args: any[]) => T;

// Los adaptadores se materializan en su primer uso. De esta forma el
// composition root registra los puertos sin abrir sockets ni conectar Kafka
// mientras Nest levanta el listener HTTP.
const providers: Provider[] = [
  {
    provide: RuntimeConfig,
    useFactory: (): RuntimeConfig => createRuntimeConfig(),
  },
  {
    provide: ApiRuntimeConfig,
    useFactory: (config: RuntimeConfig): ApiRuntimeConfig => config.api,
    inject: [RuntimeConfig],
  },
  {
    provide: KafkaRuntimeConfig,
    useFactory: (config: RuntimeConfig): KafkaRuntimeConfig => config.kafka,
    inject: [RuntimeConfig],
  },
  {
    provide: KAFKA_TOPIC_CONFIG,
    useFactory: (config: RuntimeConfig): KafkaTopicConfig => ({
      topic: config.kafka.topic,
      numPartitions: positiveIntegerFrom(
        process.env.KAFKA_ORDER_EVENTS_TOPIC_PARTITIONS,
        3,
      ),
      replicationFactor: positiveIntegerFrom(
        process.env.KAFKA_ORDER_EVENTS_TOPIC_REPLICATION_FACTOR,
        1,
      ),
    }),
    inject: [RuntimeConfig],
  },
  {
    provide: KafkaClientFactory,
    useFactory: (config: KafkaRuntimeConfig): KafkaClientFactory =>
      new KafkaClientFactory(config),
    inject: [KafkaRuntimeConfig],
  },
  {
    provide: KafkaConnectionManager,
    useFactory: (
      config: KafkaRuntimeConfig,
      clientFactory: KafkaClientFactory,
    ): KafkaConnectionManager =>
      createLazyInstance(
        KafkaConnectionManager,
        () => new KafkaConnectionManager(config, clientFactory),
      ),
    inject: [KafkaRuntimeConfig, KafkaClientFactory],
  },
  {
    provide: KafkaTopicProvisioner,
    useFactory: (
      config: KafkaRuntimeConfig,
      topicConfig: KafkaTopicConfig,
      clientFactory: KafkaClientFactory,
    ): KafkaTopicProvisioner =>
      createLazyInstance(
        KafkaTopicProvisioner,
        () => new KafkaTopicProvisioner(config, topicConfig, clientFactory),
      ),
    inject: [KafkaRuntimeConfig, KAFKA_TOPIC_CONFIG, KafkaClientFactory],
  },
  {
    provide: LiveOrderFeed,
    useFactory: (): LiveOrderFeed => new LiveOrderFeed(),
  },
  {
    provide: KafkaOrderEventProducer,
    useFactory: (
      connectionManager: KafkaConnectionManager,
    ): KafkaOrderEventProducer =>
      createLazyInstance(
        KafkaOrderEventProducer,
        () => new KafkaOrderEventProducer(connectionManager),
      ),
    inject: [KafkaConnectionManager],
  },
  {
    provide: KafkaOrderEventConsumer,
    useFactory: (
      connectionManager: KafkaConnectionManager,
      handler: LiveOrderFeed,
      config: RuntimeConfig,
    ): KafkaOrderEventConsumer =>
      createLazyInstance(
        KafkaOrderEventConsumer,
        () =>
          new KafkaOrderEventConsumer(connectionManager, handler, {
            topic: config.kafka.topic,
            fromBeginning: false,
            autoConnect: false,
            logger: new Logger('KafkaOrderEventConsumer'),
          }),
      ),
    inject: [KafkaConnectionManager, LiveOrderFeed, RuntimeConfig],
  },
  {
    provide: KafkaLifecycleAdapter,
    useFactory: (
      connectionManager: KafkaConnectionManager,
      orderEventConsumer: KafkaOrderEventConsumer,
    ): KafkaLifecycleAdapter =>
      createLazyInstance(
        KafkaLifecycleAdapter,
        () =>
          new KafkaLifecycleAdapter({
            connectionManager,
            // La creación del topic pertenece a infra-local; la aplicación
            // solo administra las conexiones de productor y consumidor.
            topicProvisioner: null,
            orderEventConsumer,
            logger: new Logger('KafkaLifecycleAdapter'),
          }),
      ),
    inject: [KafkaConnectionManager, KafkaOrderEventConsumer],
  },
  {
    provide: OrderEventPublisher,
    useFactory: (
      transport: KafkaOrderEventProducer,
    ): OrderEventPublisher => new OrderEventPublisher(transport),
    inject: [KafkaOrderEventProducer],
  },
  {
    provide: ApiServer,
    useFactory: (
      kafkaLifecycle: KafkaLifecycleAdapter,
      config: ApiRuntimeConfig,
    ): ApiServer =>
      createLazyInstance(ApiServer, () => {
        const ServerType = ApiServer as unknown as new (
          lifecycle: KafkaLifecycleAdapter,
          runtimeConfig: ApiRuntimeConfig,
        ) => ApiServer;
        return new ServerType(kafkaLifecycle, config);
      }),
    inject: [KafkaLifecycleAdapter, ApiRuntimeConfig],
  },
];

@Module({
  providers,
  exports: [
    RuntimeConfig,
    ApiRuntimeConfig,
    KafkaRuntimeConfig,
    KAFKA_TOPIC_CONFIG,
    KafkaClientFactory,
    KafkaConnectionManager,
    KafkaTopicProvisioner,
    KafkaOrderEventProducer,
    KafkaOrderEventConsumer,
    KafkaLifecycleAdapter,
    OrderEventPublisher,
    LiveOrderFeed,
    ApiServer,
  ],
})
export class AppModule {}

function createLazyInstance<T extends object>(
  type: Constructor<T>,
  factory: () => T,
): T {
  let instance: T | null = null;
  let resolving = false;

  const resolve = (): T => {
    if (instance !== null) {
      return instance;
    }
    if (resolving) {
      throw new Error('Circular lazy initialization for ' + type.name + '.');
    }

    resolving = true;
    try {
      instance = factory();
      return instance;
    } finally {
      resolving = false;
    }
  };

  const target = Object.create(type.prototype) as T;

  return new Proxy(target, {
    get(_target, property) {
      if (property === 'constructor') {
        return type;
      }
      if (property === 'then') {
        return undefined;
      }

      const prototypeMember = Reflect.get(type.prototype, property) as unknown;

      if (typeof prototypeMember === 'function') {
        return (...args: unknown[]): unknown => {
          const current = resolve();
          const method = Reflect.get(current, property) as unknown;

          if (typeof method !== 'function') {
            throw new TypeError(
              'Method ' + String(property) + ' is not available.',
            );
          }

          return method.apply(current, args);
        };
      }

      const current = resolve();
      const value = Reflect.get(current, property) as unknown;
      return typeof value === 'function'
        ? (value as (...args: unknown[]) => unknown).bind(current)
        : value;
    },
    set(_target, property, value) {
      return Reflect.set(resolve(), property, value);
    },
  });
}

function createRuntimeConfig(): RuntimeConfig {
  const runtimeType = RuntimeConfig as unknown as {
    fromEnvironment?: (environment: NodeJS.ProcessEnv) => RuntimeConfig;
  };

  if (typeof runtimeType.fromEnvironment === 'function') {
    return runtimeType.fromEnvironment(process.env);
  }

  return new RuntimeConfig(buildRuntimeConfigInput(process.env));
}

function buildRuntimeConfigInput(
  environment: NodeJS.ProcessEnv,
): RuntimeConfigInput {
  const host = environment.API_HOST ?? environment.HOST;
  const port = parseOptionalPort(environment.API_PORT ?? environment.PORT);

  return {
    nodeEnv: environment.NODE_ENV,
    host,
    port,
    api: {
      host,
      port,
      basePath: environment.API_BASE_PATH,
      globalPrefix: environment.API_GLOBAL_PREFIX,
      corsOrigin: parseCorsOrigin(
        environment.CORS_ORIGIN ?? environment.CORS_ORIGINS,
      ),
      sseHeartbeatMs: parseOptionalPositiveInteger(
        environment.SSE_HEARTBEAT_MS,
      ),
      sseRetryMs: parseOptionalPositiveInteger(environment.SSE_RETRY_MS),
    },
    kafka: KafkaRuntimeConfig.fromEnvironment(environment),
  };
}

function parseCorsOrigin(
  value: string | undefined,
): string | string[] | undefined {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }

  const origins = value
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  if (origins.length === 0) {
    return undefined;
  }

  return origins.length === 1 ? origins[0] : origins;
}

function parseOptionalPort(value: string | undefined): number | undefined {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65_535
    ? parsed
    : undefined;
}

function parseOptionalPositiveInteger(
  value: string | undefined,
): number | undefined {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function positiveIntegerFrom(value: string | undefined, fallback: number): number {
  return parseOptionalPositiveInteger(value) ?? fallback;
}