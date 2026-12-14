import type { Admin } from 'kafkajs';
import {
  KafkaRuntimeConfig,
  isKafkaRuntimeConfig,
} from '../../domain/models/kafka-runtime-config.model';
import { KafkaConnectionManager } from './kafka-connection-manager';
import { KafkaClientFactory } from './kafka-client-factory';
import type { KafkaTopicConfig } from './kafka-topic.config';

export interface KafkaTopicConfigEntry {
  name: string;
  value: string;
}

export interface KafkaTopicDefinition {
  topic: string;
  numPartitions: number;
  replicationFactor: number;
  configEntries?: KafkaTopicConfigEntry[];
}

export interface KafkaTopicProvisionerOptions {
  waitForLeaders?: boolean;
  validateOnly?: boolean;
  timeoutMs?: number;
}

export type TopicConfigSource = KafkaTopicConfig | string | string[];

interface ResolvedProvisionerDependencies {
  runtimeConfig?: KafkaRuntimeConfig;
  topicConfig?: TopicConfigSource;
  clientFactory?: KafkaClientFactory;
  options: KafkaTopicProvisionerOptions;
}

/** Error de infraestructura que conserva la causa original de KafkaJS. */
export class KafkaTopicProvisioningError extends Error {
  readonly cause?: unknown;
  readonly topics: string[];

  constructor(message: string, cause?: unknown, topics: string[] = []) {
    super(message);
    this.name = 'KafkaTopicProvisioningError';
    this.cause = cause;
    this.topics = topics;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Comprueba los topics requeridos y crea únicamente los que faltan.
 *
 * El administrador se conecta y desconecta dentro de cada operación; la clase
 * no participa en el ciclo de vida del productor/consumidor ni abre conexiones
 * al ser construida.
 */
export class KafkaTopicProvisioner {
  private readonly runtimeConfig: KafkaRuntimeConfig;
  private readonly topicConfig: TopicConfigSource | null;
  private readonly clientFactory: KafkaClientFactory;
  private readonly options: Required<KafkaTopicProvisionerOptions>;
  private provisioning: Promise<boolean> | null = null;

  constructor();
  constructor(
    runtimeConfig: KafkaRuntimeConfig,
    topicConfig?: KafkaTopicConfig,
    clientFactory?: KafkaClientFactory,
  );
  constructor(
    connectionManager: KafkaConnectionManager,
    topicConfig?: KafkaTopicConfig,
    clientFactory?: KafkaClientFactory,
  );
  constructor(
    clientFactory: KafkaClientFactory,
    runtimeConfig?: KafkaRuntimeConfig,
    topicConfig?: KafkaTopicConfig,
  );
  constructor(
    topicConfig: KafkaTopicConfig,
    runtimeConfig?: KafkaRuntimeConfig,
  );
  constructor(...dependencies: unknown[]);
  constructor(...dependencies: unknown[]) {
    const resolved = resolveProvisionerDependencies(dependencies);

    this.clientFactory =
      resolved.clientFactory ?? new KafkaClientFactory(resolved.runtimeConfig);
    this.runtimeConfig =
      resolved.runtimeConfig ?? this.clientFactory.getRuntimeConfig();
    this.topicConfig = resolved.topicConfig ?? null;
    this.options = {
      waitForLeaders: resolved.options.waitForLeaders ?? true,
      validateOnly: resolved.options.validateOnly ?? false,
      timeoutMs: resolved.options.timeoutMs ?? 30_000,
    };
  }

  /** Devuelve true cuando todos los topics requeridos existen al finalizar. */
  async ensureTopics(): Promise<boolean> {
    if (this.provisioning) {
      return this.provisioning;
    }

    const operation = this.provisionMissingTopics();
    this.provisioning = operation;

    try {
      return await operation;
    } finally {
      if (this.provisioning === operation) {
        this.provisioning = null;
      }
    }
  }

  async provision(): Promise<boolean> {
    return this.ensureTopics();
  }

  async provisionTopics(): Promise<boolean> {
    return this.ensureTopics();
  }

  async ensureRequiredTopics(): Promise<boolean> {
    return this.ensureTopics();
  }

  async ensureTopic(
    topic: string,
    overrides: Partial<Omit<KafkaTopicDefinition, 'topic'>> = {},
  ): Promise<boolean> {
    const definitions = this.resolveTopicDefinitions();
    const definition =
      definitions.find((candidate) => candidate.topic === topic) ??
      createTopicDefinition(topic, overrides);

    return this.withAdmin(async (admin) => {
      const existing = new Set(await admin.listTopics());
      if (existing.has(definition.topic)) {
        return true;
      }
      if (this.options.validateOnly) {
        return false;
      }

      await admin.createTopics({
        topics: [definition],
        waitForLeaders: this.options.waitForLeaders,
        timeout: this.options.timeoutMs,
      });

      return (await admin.listTopics()).includes(definition.topic);
    });
  }

  /** Solo comprueba; no crea topics. */
  async verifyTopics(): Promise<boolean> {
    const missing = await this.getMissingTopics();
    return missing.length === 0;
  }

  async hasRequiredTopics(): Promise<boolean> {
    return this.verifyTopics();
  }

  async getMissingTopics(): Promise<string[]> {
    const definitions = this.resolveTopicDefinitions();

    return this.withAdmin(async (admin) => {
      const existing = new Set(await admin.listTopics());
      return definitions
        .filter((definition) => !existing.has(definition.topic))
        .map((definition) => definition.topic);
    });
  }

  describeTopics(): KafkaTopicDefinition[] {
    return this.resolveTopicDefinitions().map((definition) => ({
      ...definition,
      configEntries: definition.configEntries?.map((entry) => ({ ...entry })),
    }));
  }

  private async provisionMissingTopics(): Promise<boolean> {
    const definitions = this.resolveTopicDefinitions();

    if (definitions.length === 0) {
      return true;
    }

    return this.withAdmin(async (admin) => {
      const existing = new Set(await admin.listTopics());
      const missing = definitions.filter(
        (definition) => !existing.has(definition.topic),
      );

      if (missing.length === 0) {
        return true;
      }
      if (this.options.validateOnly) {
        return false;
      }

      await admin.createTopics({
        topics: missing.map((definition) => ({ ...definition })),
        waitForLeaders: this.options.waitForLeaders,
        timeout: this.options.timeoutMs,
      });

      const topicsAfterCreation = new Set(await admin.listTopics());
      const stillMissing = definitions.filter(
        (definition) => !topicsAfterCreation.has(definition.topic),
      );

      if (stillMissing.length > 0) {
        throw new KafkaTopicProvisioningError(
          `Kafka no confirmó la creación de los topics: ${stillMissing
            .map((definition) => definition.topic)
            .join(', ')}`,
          undefined,
          stillMissing.map((definition) => definition.topic),
        );
      }

      return true;
    });
  }

  private async withAdmin<T>(
    operation: (admin: Admin) => Promise<T>,
  ): Promise<T> {
    const admin = this.clientFactory.createAdmin(this.runtimeConfig);
    let connected = false;

    try {
      await admin.connect();
      connected = true;
      return await operation(admin);
    } catch (error) {
      if (error instanceof KafkaTopicProvisioningError) {
        throw error;
      }

      throw new KafkaTopicProvisioningError(
        `No se pudieron comprobar o aprovisionar los topics de Kafka: ${errorMessage(
          error,
        )}`,
        error,
        this.resolveTopicDefinitions().map((definition) => definition.topic),
      );
    } finally {
      if (connected) {
        try {
          await admin.disconnect();
        } catch {
          // La operación principal ya terminó; un fallo al cerrar no debe ocultarla.
        }
      }
    }
  }

  private resolveTopicDefinitions(): KafkaTopicDefinition[] {
    const definitions = normalizeTopicDefinitions(
      this.topicConfig,
      this.runtimeConfig,
    );
    return definitions;
  }
}

function resolveProvisionerDependencies(
  dependencies: unknown[],
): ResolvedProvisionerDependencies {
  const resolved: ResolvedProvisionerDependencies = { options: {} };

  for (const dependency of dependencies) {
    if (dependency === undefined || dependency === null) {
      continue;
    }

    if (dependency instanceof KafkaClientFactory) {
      resolved.clientFactory = dependency;
      continue;
    }

    if (dependency instanceof KafkaConnectionManager) {
      resolved.clientFactory = resolved.clientFactory ?? undefined;
      continue;
    }

    if (isKafkaRuntimeConfig(dependency)) {
      resolved.runtimeConfig = dependency as KafkaRuntimeConfig;
      continue;
    }

    if (typeof dependency === 'string' || Array.isArray(dependency)) {
      resolved.topicConfig = dependency as string | string[];
      continue;
    }

    if (isRecord(dependency)) {
      if (
        typeof dependency.topic === 'string' ||
        typeof dependency.numPartitions === 'number' ||
        typeof dependency.replicationFactor === 'number'
      ) {
        resolved.topicConfig = dependency as unknown as KafkaTopicConfig;
      } else if (
        'waitForLeaders' in dependency ||
        'validateOnly' in dependency ||
        'timeoutMs' in dependency
      ) {
        resolved.options = dependency as KafkaTopicProvisionerOptions;
      }
    }
  }

  return resolved;
}

function normalizeTopicDefinitions(
  source: TopicConfigSource | null,
  runtimeConfig: KafkaRuntimeConfig,
): KafkaTopicDefinition[] {
  const definitions = new Map<string, KafkaTopicDefinition>();

  const addDefinition = (
    topic: string,
    overrides: Record<string, unknown> | Partial<KafkaTopicDefinition> = {},
  ): void => {
    const trimmed = topic.trim();
    if (trimmed.length === 0 || definitions.has(trimmed)) {
      return;
    }
    definitions.set(trimmed, createTopicDefinition(trimmed, overrides));
  };

  const collect = (value: unknown, visited = new Set<unknown>()): void => {
    if (value === undefined || value === null) {
      return;
    }

    if (typeof value === 'string') {
      addDefinition(value);
      return;
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        collect(item, visited);
      }
      return;
    }

    if (!isRecord(value) || visited.has(value)) {
      return;
    }
    visited.add(value);

    if (typeof value.topic === 'string') {
      addDefinition(value.topic, value);
    } else if (typeof value.name === 'string') {
      addDefinition(value.name, value);
    } else if (typeof value.topicName === 'string') {
      addDefinition(value.topicName, value);
    }

    if (typeof value.orderEventsTopic === 'string') {
      addDefinition(value.orderEventsTopic, value);
    }

    if (value.topic !== undefined && typeof value.topic !== 'string') {
      collect(value.topic, visited);
    }
    if (value.orderEvents !== undefined) {
      collect(value.orderEvents, visited);
    }
    if (value.topics !== undefined) {
      collect(value.topics, visited);
    }
    if (value.requiredTopics !== undefined) {
      collect(value.requiredTopics, visited);
    }
    if (value.definitions !== undefined) {
      collect(value.definitions, visited);
    }
  };

  collect(source);

  if (definitions.size === 0) {
    collect(runtimeConfig.topic);
  }

  return [...definitions.values()];
}

function createTopicDefinition(
  topic: string,
  source: Record<string, unknown> | Partial<KafkaTopicDefinition> = {},
): KafkaTopicDefinition {
  const record = source as Record<string, unknown>;
  const numPartitions = firstPositiveInteger(
    record.numPartitions,
    record.partitions,
    record.partitionCount,
  );
  const replicationFactor = firstPositiveInteger(
    record.replicationFactor,
    record.replicas,
  );
  const configEntries = normalizeConfigEntries(
    record.configEntries ?? record.configs,
  );

  return {
    topic: topic.trim(),
    numPartitions:
      numPartitions ??
      positiveIntegerFromEnvironment('KAFKA_TOPIC_PARTITIONS', 3),
    replicationFactor:
      replicationFactor ??
      positiveIntegerFromEnvironment('KAFKA_TOPIC_REPLICATION_FACTOR', 1),
    ...(configEntries.length > 0 ? { configEntries } : {}),
  };
}

function normalizeConfigEntries(value: unknown): KafkaTopicConfigEntry[] {
  if (Array.isArray(value)) {
    return value.flatMap((entry) => {
      if (!isRecord(entry)) {
        return [];
      }

      const name =
        typeof entry.name === 'string'
          ? entry.name
          : typeof entry.key === 'string'
            ? entry.key
            : null;
      const entryValue = entry.value;

      if (
        name === null ||
        (typeof entryValue !== 'string' && typeof entryValue !== 'number')
      ) {
        return [];
      }

      return [{ name, value: String(entryValue) }];
    });
  }

  if (isRecord(value)) {
    return Object.entries(value)
      .filter(
        ([, entryValue]) =>
          typeof entryValue === 'string' || typeof entryValue === 'number',
      )
      .map(([name, entryValue]) => ({ name, value: String(entryValue) }));
  }

  return [];
}

function firstPositiveInteger(...values: unknown[]): number | null {
  for (const value of values) {
    if (isPositiveInteger(value)) {
      return value;
    }
  }
  return null;
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

function positiveIntegerFromEnvironment(
  name: string,
  fallback: number,
): number {
  const rawValue = process.env[name];
  if (rawValue === undefined || rawValue.trim() === '') {
    return fallback;
  }

  const parsed = Number(rawValue);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export default KafkaTopicProvisioner;