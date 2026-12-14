/**
 * Estado observable del proceso.
 *
 * Mantiene una vista coherente de HTTP y de las dos conexiones Kafka. La
 * aplicación puede reemplazar el estado de forma inmutable mediante las
 * funciones de transición, sin acoplar el health check a KafkaJS.
 */

export type RuntimeComponentStatus =
  | 'unknown'
  | 'starting'
  | 'ready'
  | 'degraded'
  | 'unavailable'
  | 'stopped';

export interface HttpServerRuntimeState {
  listening: boolean;
  host: string;
  port: number;
  baseUrl: string;
  startedAt: string | null;
}

export interface KafkaDependencyRuntimeState {
  status: RuntimeComponentStatus;
  producerConnected: boolean;
  consumerConnected: boolean;
  topic: string;
  lastError: string | null;
}

export interface ServerRuntimeStateInput {
  httpListening?: boolean;
  isHttpListening?: boolean;
  kafkaProducerConnected?: boolean;
  producerConnected?: boolean;
  kafkaConsumerConnected?: boolean;
  consumerConnected?: boolean;
  kafkaConnected?: boolean;
  isKafkaConnected?: boolean;
  http?: Partial<HttpServerRuntimeState>;
  kafka?: Partial<KafkaDependencyRuntimeState>;
  startedAt?: string | Date | null;
  updatedAt?: string | Date;
  lastError?: string | null;
  status?: RuntimeComponentStatus;
}

export class ServerRuntimeState {
  httpListening?: boolean;
  isHttpListening?: boolean;
  kafkaProducerConnected?: boolean;
  producerConnected?: boolean;
  kafkaConsumerConnected?: boolean;
  consumerConnected?: boolean;
  kafkaConnected?: boolean;
  isKafkaConnected?: boolean;
  http?: HttpServerRuntimeState;
  kafka?: KafkaDependencyRuntimeState;
  startedAt?: string | null;
  updatedAt?: string;
  lastError?: string | null;
  status?: RuntimeComponentStatus;

  constructor(input?: ServerRuntimeStateInput);
  constructor(httpListening: boolean, kafkaConnected?: boolean);
  constructor(
    inputOrHttpListening: ServerRuntimeStateInput | boolean = {},
    kafkaConnected = false,
  ) {
    const input: ServerRuntimeStateInput =
      typeof inputOrHttpListening === 'boolean'
        ? {
            httpListening: inputOrHttpListening,
            kafkaConnected,
          }
        : inputOrHttpListening;

    const now = new Date().toISOString();
    const httpInput = input.http ?? {};
    const kafkaInput = input.kafka ?? {};
    const listening =
      input.httpListening ??
      input.isHttpListening ??
      httpInput.listening ??
      false;
    const kafkaPair = input.kafkaConnected ?? input.isKafkaConnected;
    const producerConnected =
      input.kafkaProducerConnected ??
      input.producerConnected ??
      kafkaInput.producerConnected ??
      kafkaPair ??
      false;
    const consumerConnected =
      input.kafkaConsumerConnected ??
      input.consumerConnected ??
      kafkaInput.consumerConnected ??
      kafkaPair ??
      false;
    const lastError = input.lastError ?? kafkaInput.lastError ?? null;
    const host = nonEmptyOr(httpInput.host, '0.0.0.0');
    const port = validPortOr(httpInput.port, 3000);
    const startedAt = normalizeTimestamp(input.startedAt);
    const effectiveStartedAt = listening ? (startedAt ?? now) : startedAt;
    const kafkaStatus =
      kafkaInput.status ??
      deriveKafkaStatus(producerConnected, consumerConnected, lastError);
    const overallStatus =
      input.status ??
      deriveOverallStatus(
        listening,
        producerConnected,
        consumerConnected,
        lastError,
      );

    this.httpListening = listening;
    this.isHttpListening = listening;
    this.kafkaProducerConnected = producerConnected;
    this.producerConnected = producerConnected;
    this.kafkaConsumerConnected = consumerConnected;
    this.consumerConnected = consumerConnected;
    this.kafkaConnected = producerConnected && consumerConnected;
    this.isKafkaConnected = this.kafkaConnected;
    this.startedAt = effectiveStartedAt;
    this.updatedAt = normalizeTimestamp(input.updatedAt) ?? now;
    this.lastError = lastError;
    this.status = overallStatus;
    this.http = {
      listening,
      host,
      port,
      baseUrl: nonEmptyOr(httpInput.baseUrl, buildBaseUrl(host, port)),
      startedAt:
        normalizeTimestamp(httpInput.startedAt) ?? effectiveStartedAt,
    };
    this.kafka = {
      status: kafkaStatus,
      producerConnected,
      consumerConnected,
      topic: nonEmptyOr(kafkaInput.topic, 'orders.events'),
      lastError,
    };
  }

  static initial(input: ServerRuntimeStateInput = {}): ServerRuntimeState {
    return new ServerRuntimeState(input);
  }

  static from(value: unknown): ServerRuntimeState {
    if (value instanceof ServerRuntimeState) {
      return new ServerRuntimeState(value);
    }
    if (isRecord(value)) {
      return new ServerRuntimeState(
        value as unknown as ServerRuntimeStateInput,
      );
    }
    return new ServerRuntimeState();
  }
}

export interface HttpListeningUpdate {
  host?: string;
  port?: number;
  baseUrl?: string;
}

export function createInitialServerRuntimeState(
  input: ServerRuntimeStateInput = {},
): ServerRuntimeState {
  return new ServerRuntimeState(input);
}

export function markHttpListening(
  state: ServerRuntimeState,
  update: boolean | HttpListeningUpdate = {},
): ServerRuntimeState {
  const listening = typeof update === 'boolean' ? update : true;
  const details = typeof update === 'boolean' ? {} : update;

  return new ServerRuntimeState({
    httpListening: listening,
    kafkaProducerConnected: state.kafkaProducerConnected,
    kafkaConsumerConnected: state.kafkaConsumerConnected,
    startedAt: state.startedAt,
    lastError: state.lastError,
    status: listening ? state.status : 'stopped',
    http: {
      ...(state.http ?? {}),
      ...details,
      listening,
    },
    kafka: state.kafka,
  });
}

export function markKafkaProducerConnected(
  state: ServerRuntimeState,
  connected = true,
): ServerRuntimeState {
  return new ServerRuntimeState({
    httpListening: state.httpListening,
    kafkaProducerConnected: connected,
    kafkaConsumerConnected: state.kafkaConsumerConnected,
    startedAt: state.startedAt,
    lastError: connected ? state.lastError : state.lastError,
    http: state.http,
    kafka: {
      ...(state.kafka ?? {}),
      producerConnected: connected,
    },
  });
}

export function markKafkaConsumerConnected(
  state: ServerRuntimeState,
  connected = true,
): ServerRuntimeState {
  return new ServerRuntimeState({
    httpListening: state.httpListening,
    kafkaProducerConnected: state.kafkaProducerConnected,
    kafkaConsumerConnected: connected,
    startedAt: state.startedAt,
    lastError: state.lastError,
    http: state.http,
    kafka: {
      ...(state.kafka ?? {}),
      consumerConnected: connected,
    },
  });
}

export function markRuntimeError(
  state: ServerRuntimeState,
  error: unknown,
): ServerRuntimeState {
  const message = errorMessage(error);

  return new ServerRuntimeState({
    httpListening: state.httpListening,
    kafkaProducerConnected: state.kafkaProducerConnected,
    kafkaConsumerConnected: state.kafkaConsumerConnected,
    startedAt: state.startedAt,
    lastError: message,
    status: 'degraded',
    http: state.http,
    kafka: {
      ...(state.kafka ?? {}),
      status: 'degraded',
      lastError: message,
    },
  });
}

export function isServerReady(state: ServerRuntimeState): boolean {
  return (
    state.httpListening === true &&
    state.kafkaProducerConnected === true &&
    state.kafkaConsumerConnected === true
  );
}

export function isServerHealthy(state: ServerRuntimeState): boolean {
  return (
    state.httpListening === true &&
    state.status !== 'unavailable' &&
    state.status !== 'stopped'
  );
}

export function toPublicServerRuntimeState(
  state: ServerRuntimeState,
): Record<string, unknown> {
  return {
    status: state.status ?? 'unknown',
    http: state.http ? { ...state.http } : null,
    kafka: state.kafka ? { ...state.kafka } : null,
    startedAt: state.startedAt ?? null,
    updatedAt: state.updatedAt ?? null,
    lastError: state.lastError ?? null,
  };
}

function deriveOverallStatus(
  listening: boolean,
  producerConnected: boolean,
  consumerConnected: boolean,
  lastError: string | null,
): RuntimeComponentStatus {
  if (!listening) {
    return 'stopped';
  }
  if (producerConnected && consumerConnected && lastError === null) {
    return 'ready';
  }
  return lastError !== null ? 'degraded' : 'starting';
}

function deriveKafkaStatus(
  producerConnected: boolean,
  consumerConnected: boolean,
  lastError: string | null,
): RuntimeComponentStatus {
  if (producerConnected && consumerConnected && lastError === null) {
    return 'ready';
  }
  if (lastError !== null || producerConnected || consumerConnected) {
    return 'degraded';
  }
  return 'unknown';
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return typeof error === 'string' ? error : 'Unknown runtime failure';
}

function normalizeTimestamp(
  value: string | Date | null | undefined,
): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function nonEmptyOr(value: string | undefined, fallback: string): string {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : fallback;
}

function validPortOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value > 0 &&
    value <= 65_535
    ? value
    : fallback;
}

function buildBaseUrl(host: string, port: number): string {
  return `http://${host}:${port}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}