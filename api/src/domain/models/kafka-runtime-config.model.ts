/**
 * Configuración de Kafka expresada en términos del dominio.
 *
 * El modelo no conoce KafkaJS ni lee directamente process.env: los adaptadores
 * de infraestructura pueden construirlo desde variables de entorno y entregarlo
 * ya validado al administrador de conexiones.
 */

export const DEFAULT_KAFKA_CLIENT_ID = 'order-events-api';
export const DEFAULT_KAFKA_GROUP_ID = 'order-events-api-group';
export const DEFAULT_KAFKA_ORDER_EVENTS_TOPIC = 'orders.events';
export const DEFAULT_KAFKA_BROKERS: readonly string[] = ['localhost:9092'];

export type KafkaSaslMechanism = 'plain' | 'scram-sha-256' | 'scram-sha-512';

export interface KafkaSaslConfig {
  mechanism: KafkaSaslMechanism;
  username: string;
  password: string;
}

export interface KafkaRuntimeOptions {
  connectionTimeoutMs?: number;
  requestTimeoutMs?: number;
  retries?: number;
  initialRetryTime?: number;
  ssl?: boolean;
  sasl?: KafkaSaslConfig | null;
}

export interface KafkaRuntimeConfigInput extends KafkaRuntimeOptions {
  clientId: string;
  brokers: string[] | string;
  groupId: string;
  topic: string;
}

export class KafkaRuntimeConfig {
  clientId: string;
  brokers: string[];
  groupId: string;
  topic: string;
  connectionTimeoutMs: number;
  requestTimeoutMs: number;
  retries: number;
  initialRetryTime: number;
  ssl: boolean;
  sasl: KafkaSaslConfig | null;

  constructor();
  constructor(input: Partial<KafkaRuntimeConfigInput>);
  constructor(
    clientId: string,
    brokers: string[] | string,
    groupId: string,
    topic: string,
    options?: KafkaRuntimeOptions,
  );
  constructor(
    inputOrClientId: Partial<KafkaRuntimeConfigInput> | string = {},
    brokers?: string[] | string,
    groupId?: string,
    topic?: string,
    options: KafkaRuntimeOptions = {},
  ) {
    const input: Partial<KafkaRuntimeConfigInput> =
      typeof inputOrClientId === 'string'
        ? {
            clientId: inputOrClientId,
            brokers: brokers ?? DEFAULT_KAFKA_BROKERS,
            groupId: groupId ?? DEFAULT_KAFKA_GROUP_ID,
            topic: topic ?? DEFAULT_KAFKA_ORDER_EVENTS_TOPIC,
            ...options,
          }
        : inputOrClientId;

    this.clientId = nonEmptyOr(input.clientId, DEFAULT_KAFKA_CLIENT_ID);
    this.brokers = parseBrokerList(input.brokers, DEFAULT_KAFKA_BROKERS);
    this.groupId = nonEmptyOr(input.groupId, DEFAULT_KAFKA_GROUP_ID);
    this.topic = nonEmptyOr(input.topic, DEFAULT_KAFKA_ORDER_EVENTS_TOPIC);
    this.connectionTimeoutMs = positiveIntegerOr(
      input.connectionTimeoutMs,
      10_000,
    );
    this.requestTimeoutMs = positiveIntegerOr(input.requestTimeoutMs, 30_000);
    this.retries = nonNegativeIntegerOr(input.retries, 5);
    this.initialRetryTime = positiveIntegerOr(input.initialRetryTime, 300);
    this.ssl = input.ssl ?? false;
    this.sasl = normalizeSasl(input.sasl);
  }

  static from(value: unknown): KafkaRuntimeConfig {
    if (!isRecord(value)) {
      throw new TypeError('La configuración de Kafka debe ser un objeto.');
    }

    const config = new KafkaRuntimeConfig({
      clientId:
        typeof value.clientId === 'string' ? value.clientId : undefined,
      brokers:
        typeof value.brokers === 'string' || Array.isArray(value.brokers)
          ? (value.brokers as string | string[])
          : undefined,
      groupId: typeof value.groupId === 'string' ? value.groupId : undefined,
      topic: typeof value.topic === 'string' ? value.topic : undefined,
      connectionTimeoutMs:
        typeof value.connectionTimeoutMs === 'number'
          ? value.connectionTimeoutMs
          : undefined,
      requestTimeoutMs:
        typeof value.requestTimeoutMs === 'number'
          ? value.requestTimeoutMs
          : undefined,
      retries: typeof value.retries === 'number' ? value.retries : undefined,
      initialRetryTime:
        typeof value.initialRetryTime === 'number'
          ? value.initialRetryTime
          : undefined,
      ssl: typeof value.ssl === 'boolean' ? value.ssl : undefined,
      sasl: isKafkaSaslConfig(value.sasl) ? value.sasl : null,
    });

    assertValidKafkaRuntimeConfig(config);
    return config;
  }

  static fromEnvironment(
    environment: NodeJS.ProcessEnv = process.env,
  ): KafkaRuntimeConfig {
    return new KafkaRuntimeConfig({
      clientId: environment.KAFKA_CLIENT_ID,
      brokers: environment.KAFKA_BROKERS,
      groupId: environment.KAFKA_GROUP_ID,
      topic: environment.KAFKA_ORDER_EVENTS_TOPIC,
      connectionTimeoutMs: parseOptionalPositiveInteger(
        environment.KAFKA_CONNECTION_TIMEOUT_MS,
      ),
      requestTimeoutMs: parseOptionalPositiveInteger(
        environment.KAFKA_REQUEST_TIMEOUT_MS,
      ),
      retries: parseOptionalNonNegativeInteger(environment.KAFKA_RETRIES),
      ssl: parseOptionalBoolean(environment.KAFKA_SSL),
    });
  }
}

export function isKafkaRuntimeConfig(
  value: unknown,
): value is KafkaRuntimeConfig {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.clientId === 'string' &&
    value.clientId.trim().length > 0 &&
    Array.isArray(value.brokers) &&
    value.brokers.length > 0 &&
    value.brokers.every(
      (broker) => typeof broker === 'string' && broker.trim().length > 0,
    ) &&
    typeof value.groupId === 'string' &&
    value.groupId.trim().length > 0 &&
    typeof value.topic === 'string' &&
    value.topic.trim().length > 0
  );
}

export function assertValidKafkaRuntimeConfig(
  value: unknown,
): asserts value is KafkaRuntimeConfig {
  if (!isKafkaRuntimeConfig(value)) {
    throw new TypeError(
      'KafkaRuntimeConfig requiere clientId, groupId, topic y al menos un broker válido.',
    );
  }

  if (
    !Number.isInteger(value.connectionTimeoutMs) ||
    value.connectionTimeoutMs <= 0 ||
    !Number.isInteger(value.requestTimeoutMs) ||
    value.requestTimeoutMs <= 0
  ) {
    throw new TypeError('Los timeouts de Kafka deben ser enteros positivos.');
  }

  if (!Number.isInteger(value.retries) || value.retries < 0) {
    throw new TypeError('El número de reintentos de Kafka no es válido.');
  }
}

export function parseBrokerList(
  value: string | readonly string[] | undefined,
  fallback: readonly string[] = DEFAULT_KAFKA_BROKERS,
): string[] {
  const rawValues = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];

  const brokers = rawValues
    .flatMap((entry) => String(entry).split(','))
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);

  return brokers.length > 0 ? [...new Set(brokers)] : [...fallback];
}

/** Devuelve una representación apta para logs, sin credenciales SASL. */
export function toSafeKafkaRuntimeConfig(
  config: KafkaRuntimeConfig,
): Record<string, unknown> {
  return {
    clientId: config.clientId,
    brokers: [...config.brokers],
    groupId: config.groupId,
    topic: config.topic,
    connectionTimeoutMs: config.connectionTimeoutMs,
    requestTimeoutMs: config.requestTimeoutMs,
    retries: config.retries,
    ssl: config.ssl,
    sasl: config.sasl
      ? { mechanism: config.sasl.mechanism, username: config.sasl.username }
      : null,
  };
}

function normalizeSasl(
  value: KafkaSaslConfig | null | undefined,
): KafkaSaslConfig | null {
  return isKafkaSaslConfig(value) ? { ...value } : null;
}

function isKafkaSaslConfig(value: unknown): value is KafkaSaslConfig {
  if (!isRecord(value)) {
    return false;
  }

  return (
    (value.mechanism === 'plain' ||
      value.mechanism === 'scram-sha-256' ||
      value.mechanism === 'scram-sha-512') &&
    typeof value.username === 'string' &&
    value.username.length > 0 &&
    typeof value.password === 'string'
  );
}

function nonEmptyOr(value: string | undefined, fallback: string): string {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : fallback;
}

function positiveIntegerOr(
  value: number | undefined,
  fallback: number,
): number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0
    ? value
    : fallback;
}

function nonNegativeIntegerOr(
  value: number | undefined,
  fallback: number,
): number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
    ? value
    : fallback;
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

function parseOptionalNonNegativeInteger(
  value: string | undefined,
): number | undefined {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : undefined;
}

function parseOptionalBoolean(value: string | undefined): boolean | undefined {
  if (value === undefined) {
    return undefined;
  }
  return ['true', '1', 'yes'].includes(value.trim().toLowerCase());
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}