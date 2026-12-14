import type { KafkaRuntimeConfig } from '../../domain/models/kafka-runtime-config.model';

/**
 * Valores locales conservadores: permiten levantar un único broker sin exigir
 * configuración adicional. En ambientes administrados pueden aumentarse
 * mediante variables de entorno o overrides explícitos.
 */
export const DEFAULT_KAFKA_TOPIC_PARTITIONS = 1;
export const DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR = 1;
export const DEFAULT_KAFKA_ORDER_EVENTS_TOPIC = 'orders.events';

export const KAFKA_TOPIC_PARTITIONS_ENV_VARS = [
  'KAFKA_ORDER_EVENTS_PARTITIONS',
  'KAFKA_TOPIC_PARTITIONS',
] as const;

export const KAFKA_TOPIC_REPLICATION_FACTOR_ENV_VARS = [
  'KAFKA_ORDER_EVENTS_REPLICATION_FACTOR',
  'KAFKA_TOPIC_REPLICATION_FACTOR',
] as const;

/**
 * Contrato estructural compatible con la entrada de aprovisionamiento de
 * KafkaJS, sin acoplar la configuración a los tipos del cliente.
 */
export interface KafkaTopicConfig {
  topic: string;
  numPartitions: number;
  replicationFactor: number;
}

export interface KafkaTopicConfigOverrides {
  topic?: string;
  numPartitions?: number;
  replicationFactor?: number;
}

export type KafkaTopicRuntimeSource = Pick<KafkaRuntimeConfig, 'topic'>;

/**
 * Deriva la definición del topic desde la configuración ya normalizada de
 * Kafka. La función es pura: no abre conexiones ni consulta process.env.
 */
export function deriveKafkaTopicConfig(
  runtimeConfig: KafkaTopicRuntimeSource,
  overrides: KafkaTopicConfigOverrides = {},
): KafkaTopicConfig {
  const runtimeTopic = normalizeRuntimeTopic(runtimeConfig?.topic);
  const topic = resolveTopic(overrides.topic, runtimeTopic);

  return {
    topic,
    numPartitions: positiveIntegerOr(
      overrides.numPartitions,
      DEFAULT_KAFKA_TOPIC_PARTITIONS,
      'numPartitions',
    ),
    replicationFactor: positiveIntegerOr(
      overrides.replicationFactor,
      DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR,
      'replicationFactor',
    ),
  };
}

/**
 * Variante pensada para el composition root. Los valores ausentes o inválidos
 * del entorno conservan los defaults locales para no impedir el arranque.
 */
export function deriveKafkaTopicConfigFromEnvironment(
  runtimeConfig: KafkaTopicRuntimeSource,
  environment: Readonly<Record<string, string | undefined>> = process.env,
): KafkaTopicConfig {
  return deriveKafkaTopicConfig(runtimeConfig, {
    topic: environment.KAFKA_ORDER_EVENTS_TOPIC,
    numPartitions: readFirstPositiveInteger(
      environment,
      KAFKA_TOPIC_PARTITIONS_ENV_VARS,
    ),
    replicationFactor: readFirstPositiveInteger(
      environment,
      KAFKA_TOPIC_REPLICATION_FACTOR_ENV_VARS,
    ),
  });
}

/**
 * Entrega la colección que espera una operación de aprovisionamiento. El
 * sistema trabaja con un único topic de eventos, pero esta forma deja explícita
 * la frontera entre la definición y el administrador de Kafka.
 */
export function deriveKafkaTopicConfigs(
  runtimeConfig: KafkaTopicRuntimeSource,
  overrides: KafkaTopicConfigOverrides = {},
): KafkaTopicConfig[] {
  return [deriveKafkaTopicConfig(runtimeConfig, overrides)];
}

export function isKafkaTopicConfig(value: unknown): value is KafkaTopicConfig {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.topic === 'string' &&
    candidate.topic.trim().length > 0 &&
    isPositiveInteger(candidate.numPartitions) &&
    isPositiveInteger(candidate.replicationFactor)
  );
}

export function toKafkaTopicProvisioningConfig(
  config: KafkaTopicConfig,
): KafkaTopicConfig {
  return {
    topic: normalizeRuntimeTopic(config.topic),
    numPartitions: positiveIntegerOr(
      config.numPartitions,
      DEFAULT_KAFKA_TOPIC_PARTITIONS,
      'numPartitions',
    ),
    replicationFactor: positiveIntegerOr(
      config.replicationFactor,
      DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR,
      'replicationFactor',
    ),
  };
}

export const createKafkaTopicConfig = deriveKafkaTopicConfig;
export const buildKafkaTopicConfig = deriveKafkaTopicConfig;

function normalizeRuntimeTopic(topic: string | undefined): string {
  return typeof topic === 'string' && topic.trim().length > 0
    ? topic.trim()
    : DEFAULT_KAFKA_ORDER_EVENTS_TOPIC;
}

function resolveTopic(
  override: string | undefined,
  runtimeTopic: string,
): string {
  if (override === undefined || override.trim() === '') {
    return runtimeTopic;
  }
  return override.trim();
}

function positiveIntegerOr(
  value: number | undefined,
  fallback: number,
  field: string,
): number {
  if (value === undefined) {
    return fallback;
  }
  if (!isPositiveInteger(value)) {
    throw new RangeError(`${field} debe ser un entero positivo.`);
  }
  return value;
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

function readFirstPositiveInteger(
  environment: Readonly<Record<string, string | undefined>>,
  names: readonly string[],
): number | undefined {
  for (const name of names) {
    const rawValue = environment[name];
    if (rawValue === undefined || rawValue.trim() === '') {
      continue;
    }

    const parsed = Number(rawValue);
    if (isPositiveInteger(parsed)) {
      return parsed;
    }
  }

  return undefined;
}