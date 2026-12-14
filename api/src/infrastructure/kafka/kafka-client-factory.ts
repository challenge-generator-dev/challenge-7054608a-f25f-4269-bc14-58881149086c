import { Kafka } from 'kafkajs';
import type { Admin, Consumer, KafkaConfig, Producer } from 'kafkajs';
import { KafkaRuntimeConfig } from '../../domain/models/kafka-runtime-config.model';

/**
 * Construye los clientes de KafkaJS a partir de la configuración del dominio.
 *
 * La factoría no abre conexiones ni administra sesiones: esa responsabilidad
 * pertenece a KafkaConnectionManager. Su única tarea es traducir
 * KafkaRuntimeConfig a la configuración de KafkaJS y entregar productores,
 * consumidores y administradores nuevos.
 */
export class KafkaClientFactory {
  private readonly configuredRuntime: KafkaRuntimeConfig | null;
  private readonly kafkaByConfig = new Map<string, Kafka>();
  private environmentRuntime: KafkaRuntimeConfig | null = null;

  constructor(runtimeConfig?: KafkaRuntimeConfig) {
    this.configuredRuntime = runtimeConfig ?? null;
  }

  createProducer(runtimeConfig?: KafkaRuntimeConfig): Producer {
    const runtime = this.resolveRuntimeConfig(runtimeConfig);

    return this.resolveKafka(runtime).producer({
      allowAutoTopicCreation: false,
      retry: { retries: runtime.retries },
    });
  }

  createConsumer(
    runtimeConfigOrGroupId?: KafkaRuntimeConfig | string,
    runtimeConfig?: KafkaRuntimeConfig,
  ): Consumer {
    const runtime = this.resolveRuntimeConfig(
      typeof runtimeConfigOrGroupId === 'string'
        ? runtimeConfig
        : runtimeConfigOrGroupId,
    );
    const requestedGroupId =
      typeof runtimeConfigOrGroupId === 'string'
        ? runtimeConfigOrGroupId.trim()
        : '';
    const groupId =
      requestedGroupId.length > 0 ? requestedGroupId : runtime.groupId;

    return this.resolveKafka(runtime).consumer({
      groupId,
      retry: { retries: runtime.retries },
    });
  }

  createAdmin(runtimeConfig?: KafkaRuntimeConfig): Admin {
    return this.resolveKafka(this.resolveRuntimeConfig(runtimeConfig)).admin();
  }

  producer(runtimeConfig?: KafkaRuntimeConfig): Producer {
    return this.createProducer(runtimeConfig);
  }

  consumer(
    runtimeConfigOrGroupId?: KafkaRuntimeConfig | string,
    runtimeConfig?: KafkaRuntimeConfig,
  ): Consumer {
    return this.createConsumer(runtimeConfigOrGroupId, runtimeConfig);
  }

  getProducer(runtimeConfig?: KafkaRuntimeConfig): Producer {
    return this.createProducer(runtimeConfig);
  }

  getConsumer(
    runtimeConfigOrGroupId?: KafkaRuntimeConfig | string,
    runtimeConfig?: KafkaRuntimeConfig,
  ): Consumer {
    return this.createConsumer(runtimeConfigOrGroupId, runtimeConfig);
  }

  admin(runtimeConfig?: KafkaRuntimeConfig): Admin {
    return this.createAdmin(runtimeConfig);
  }

  getAdmin(runtimeConfig?: KafkaRuntimeConfig): Admin {
    return this.createAdmin(runtimeConfig);
  }

  getRuntimeConfig(runtimeConfig?: KafkaRuntimeConfig): KafkaRuntimeConfig {
    return this.resolveRuntimeConfig(runtimeConfig);
  }

  buildKafkaConfig(runtimeConfig?: KafkaRuntimeConfig): KafkaConfig {
    const runtime = this.resolveRuntimeConfig(runtimeConfig);
    const kafkaConfig: KafkaConfig = {
      clientId: runtime.clientId,
      brokers: [...runtime.brokers],
      connectionTimeout: runtime.connectionTimeoutMs,
      requestTimeout: runtime.requestTimeoutMs,
      retry: {
        retries: runtime.retries,
        initialRetryTime: runtime.initialRetryTime,
      },
      ssl: runtime.ssl,
    };

    if (runtime.sasl) {
      kafkaConfig.sasl = {
        mechanism: runtime.sasl.mechanism,
        username: runtime.sasl.username,
        password: runtime.sasl.password,
      };
    }

    return kafkaConfig;
  }

  private resolveRuntimeConfig(
    runtimeConfig?: KafkaRuntimeConfig,
  ): KafkaRuntimeConfig {
    if (runtimeConfig) {
      return runtimeConfig;
    }
    if (this.configuredRuntime) {
      return this.configuredRuntime;
    }
    if (!this.environmentRuntime) {
      this.environmentRuntime = KafkaRuntimeConfig.fromEnvironment();
    }
    return this.environmentRuntime;
  }

  private resolveKafka(runtimeConfig: KafkaRuntimeConfig): Kafka {
    const config = this.buildKafkaConfig(runtimeConfig);
    const cacheKey = JSON.stringify(config);
    const existing = this.kafkaByConfig.get(cacheKey);

    if (existing) {
      return existing;
    }

    const kafka = new Kafka(config);
    this.kafkaByConfig.set(cacheKey, kafka);
    return kafka;
  }
}

export default KafkaClientFactory;