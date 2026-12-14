import {
  KafkaRuntimeConfig,
  KafkaRuntimeConfigInput,
  KafkaSaslConfig,
  KafkaSaslMechanism,
  toSafeKafkaRuntimeConfig,
} from '../../domain/models/kafka-runtime-config.model';

/**
 * Configuración local de la API.
 *
 * Los valores por defecto permiten clonar el repositorio y arrancar sin un
 * archivo .env. Las variables inválidas se normalizan al valor local en lugar
 * de impedir el bootstrap; las credenciales siempre se leen del entorno.
 */
export const DEFAULT_API_HOST = '0.0.0.0';
export const DEFAULT_API_PORT = 3000;
export const DEFAULT_API_BASE_PATH = 'api';
export const DEFAULT_API_PREFIX = DEFAULT_API_BASE_PATH;
export const DEFAULT_HTTP_HOST = DEFAULT_API_HOST;
export const DEFAULT_HTTP_PORT = DEFAULT_API_PORT;
export const DEFAULT_GLOBAL_PREFIX = DEFAULT_API_BASE_PATH;
export const DEFAULT_CORS_ORIGIN = '*';
export const DEFAULT_SSE_HEARTBEAT_MS = 15_000;
export const DEFAULT_SSE_RETRY_MS = 3_000;
export const DEFAULT_NODE_ENV = 'development';

export interface ApiSseRuntimeConfig {
  heartbeatMs: number;
  retryMs: number;
}

export interface ApiRuntimeConfigInput {
  host?: string;
  port?: number;
  basePath?: string;
  globalPrefix?: string;
  prefix?: string;
  baseUrl?: string;
  apiUrl?: string;
  corsOrigin?: string | string[];
  corsOrigins?: string[];
  sseHeartbeatMs?: number;
  sseRetryMs?: number;
  sse?: Partial<ApiSseRuntimeConfig>;
}

export class ApiRuntimeConfig {
  host: string;
  port: number;
  basePath: string;
  globalPrefix: string;
  prefix: string;
  baseUrl: string;
  apiUrl: string;
  corsOrigin: string | string[];
  corsOrigins: string[];
  sseHeartbeatMs: number;
  sseRetryMs: number;
  sse: ApiSseRuntimeConfig;

  constructor(input: ApiRuntimeConfigInput = {}) {
    this.host = normalizeHost(input.host, DEFAULT_API_HOST);
    this.port = normalizePort(input.port, DEFAULT_API_PORT);

    const basePath = normalizeBasePath(
      input.basePath ?? input.globalPrefix ?? input.prefix,
      DEFAULT_API_BASE_PATH,
    );
    this.basePath = basePath;
    this.globalPrefix = basePath;
    this.prefix = basePath;

    this.baseUrl = normalizeBaseUrl(
      input.baseUrl,
      buildDefaultBaseUrl(this.host, this.port),
    );
    this.apiUrl = buildApiUrl(this.baseUrl, basePath, input.apiUrl);

    this.corsOrigins = normalizeCorsOrigins(
      input.corsOrigins ?? input.corsOrigin,
    );
    this.corsOrigin =
      this.corsOrigins.length === 1
        ? this.corsOrigins[0]
        : [...this.corsOrigins];

    const heartbeatMs = positiveIntegerOr(
      input.sseHeartbeatMs ?? input.sse?.heartbeatMs,
      DEFAULT_SSE_HEARTBEAT_MS,
    );
    const retryMs = positiveIntegerOr(
      input.sseRetryMs ?? input.sse?.retryMs,
      DEFAULT_SSE_RETRY_MS,
    );

    this.sseHeartbeatMs = heartbeatMs;
    this.sseRetryMs = retryMs;
    this.sse = { heartbeatMs, retryMs };
  }
}

export type HttpRuntimeConfig = ApiRuntimeConfig;
export type ApiServerRuntimeConfig = ApiRuntimeConfig;

export interface RuntimeConfigInput {
  nodeEnv?: string;
  environment?: string;
  host?: string;
  port?: number;
  api?: ApiRuntimeConfig | ApiRuntimeConfigInput;
  http?: ApiRuntimeConfig | ApiRuntimeConfigInput;
  server?: ApiRuntimeConfig | ApiRuntimeConfigInput;
  kafka?: KafkaRuntimeConfig | Partial<KafkaRuntimeConfigInput>;
}

/**
 * Vista única de configuración para el composition root.
 *
 * `api`, `http` y `server` apuntan al mismo objeto para que los adaptadores
 * puedan consumir la vista que resulte más natural sin mantener configuraciones
 * divergentes.
 */
export class RuntimeConfig {
  nodeEnv: string;
  environment: string;
  isProduction: boolean;
  host: string;
  port: number;
  api: ApiRuntimeConfig;
  http: ApiRuntimeConfig;
  server: ApiRuntimeConfig;
  apiConfig: ApiRuntimeConfig;
  httpConfig: ApiRuntimeConfig;
  kafka: KafkaRuntimeConfig;
  kafkaConfig: KafkaRuntimeConfig;

  constructor(input: RuntimeConfigInput = {}) {
    this.nodeEnv = nonEmptyOr(
      input.nodeEnv ?? input.environment,
      DEFAULT_NODE_ENV,
    );
    this.environment = this.nodeEnv;
    this.isProduction = this.nodeEnv.toLowerCase() === 'production';

    const apiInput =
      input.api ??
      input.http ??
      input.server ?? {
        host: input.host,
        port: input.port,
      };
    const api =
      apiInput instanceof ApiRuntimeConfig
        ? apiInput
        : new ApiRuntimeConfig(apiInput);

    this.api = api;
    this.http = api;
    this.server = api;
    this.apiConfig = api;
    this.httpConfig = api;
    this.host = api.host;
    this.port = api.port;

    this.kafka =
      input.kafka instanceof KafkaRuntimeConfig
        ? input.kafka
        : new KafkaRuntimeConfig(input.kafka ?? {});
    this.kafkaConfig = this.kafka;
  }
}

export const RUNTIME_CONFIG = Symbol.for('app.runtime.config');
export const RUNTIME_CONFIG_TOKEN = RUNTIME_CONFIG;

/** Provider opcional para registrar la configuración en el contenedor Nest. */
export const runtimeConfigProvider = {
  provide: RUNTIME_CONFIG,
  useFactory: (): RuntimeConfig => loadRuntimeConfig(),
};

export const RUNTIME_CONFIG_PROVIDER = runtimeConfigProvider;

/** Carga y normaliza únicamente la configuración HTTP de la API. */
export function loadApiRuntimeConfig(
  environment: NodeJS.ProcessEnv = process.env,
): ApiRuntimeConfig {
  return new ApiRuntimeConfig({
    host: firstEnvironmentValue(environment, [
      'API_HOST',
      'HOST',
      'SERVER_HOST',
    ]),
    port: parseOptionalPort(
      firstEnvironmentValue(environment, [
        'API_PORT',
        'PORT',
        'SERVER_PORT',
      ]),
    ),
    basePath: firstEnvironmentValue(environment, [
      'API_BASE_PATH',
      'API_PREFIX',
      'GLOBAL_PREFIX',
    ]),
    baseUrl: firstEnvironmentValue(environment, [
      'API_BASE_URL',
      'PUBLIC_BASE_URL',
      'BASE_URL',
    ]),
    apiUrl: firstEnvironmentValue(environment, [
      'API_PUBLIC_URL',
      'PUBLIC_API_URL',
    ]),
    corsOrigin: firstEnvironmentValue(environment, [
      'CORS_ORIGIN',
      'CORS_ORIGINS',
      'API_CORS_ORIGIN',
    ]),
    sseHeartbeatMs: parseOptionalPositiveInteger(
      firstEnvironmentValue(environment, [
        'API_SSE_HEARTBEAT_MS',
        'SSE_HEARTBEAT_MS',
      ]),
    ),
    sseRetryMs: parseOptionalPositiveInteger(
      firstEnvironmentValue(environment, [
        'API_SSE_RETRY_MS',
        'SSE_RETRY_MS',
      ]),
    ),
  });
}

export function loadHttpRuntimeConfig(
  environment: NodeJS.ProcessEnv = process.env,
): ApiRuntimeConfig {
  return loadApiRuntimeConfig(environment);
}

/**
 * Construye la configuración de Kafka sin conectarse al broker.
 *
 * KafkaRuntimeConfig aporta los valores por defecto del dominio. Esta función
 * añade las credenciales SASL opcionales y el retry inicial que no forman parte
 * de fromEnvironment, manteniendo el arranque tolerante ante variables ausentes.
 */
export function loadKafkaRuntimeConfig(
  environment: NodeJS.ProcessEnv = process.env,
): KafkaRuntimeConfig {
  const fromEnvironment = KafkaRuntimeConfig.fromEnvironment(environment);
  const sasl = loadKafkaSaslConfig(environment);

  return new KafkaRuntimeConfig({
    clientId: fromEnvironment.clientId,
    brokers: fromEnvironment.brokers,
    groupId: fromEnvironment.groupId,
    topic: fromEnvironment.topic,
    connectionTimeoutMs: fromEnvironment.connectionTimeoutMs,
    requestTimeoutMs: fromEnvironment.requestTimeoutMs,
    retries: fromEnvironment.retries,
    initialRetryTime:
      parseOptionalPositiveInteger(
        environment.KAFKA_INITIAL_RETRY_TIME_MS,
      ) ?? fromEnvironment.initialRetryTime,
    ssl: fromEnvironment.ssl,
    sasl: sasl ?? fromEnvironment.sasl,
  });
}

/**
 * Lee SASL únicamente cuando el entorno contiene una configuración completa.
 *
 * Una configuración parcial se ignora para no romper el arranque local. El
 * adaptador de Kafka puede reportar la ausencia de credenciales al conectarse,
 * que es cuando realmente se necesitan.
 */
export function loadKafkaSaslConfig(
  environment: NodeJS.ProcessEnv = process.env,
): KafkaSaslConfig | null {
  const enabled = parseOptionalBoolean(environment.KAFKA_SASL_ENABLED);
  if (enabled === false) {
    return null;
  }

  const username = firstEnvironmentValue(environment, [
    'KAFKA_SASL_USERNAME',
    'KAFKA_USERNAME',
  ]);
  const password =
    environment.KAFKA_SASL_PASSWORD ?? environment.KAFKA_PASSWORD;

  if (
    username === undefined ||
    typeof password !== 'string' ||
    password.length === 0
  ) {
    return null;
  }

  const configuredMechanism = firstEnvironmentValue(environment, [
    'KAFKA_SASL_MECHANISM',
  ]);
  const mechanism: KafkaSaslMechanism | null =
    configuredMechanism === undefined
      ? 'plain'
      : parseKafkaSaslMechanism(configuredMechanism);

  if (mechanism === null) {
    return null;
  }

  return {
    mechanism,
    username,
    password,
  };
}

export function loadRuntimeConfig(
  environment: NodeJS.ProcessEnv = process.env,
): RuntimeConfig {
  return new RuntimeConfig({
    nodeEnv:
      firstEnvironmentValue(environment, ['NODE_ENV', 'APP_ENV']) ??
      DEFAULT_NODE_ENV,
    api: loadApiRuntimeConfig(environment),
    kafka: loadKafkaRuntimeConfig(environment),
  });
}

export const loadRuntimeConfigFromEnv = loadRuntimeConfig;
export const loadRuntimeConfigFromEnvironment = loadRuntimeConfig;
export const readRuntimeConfig = loadRuntimeConfig;
export const resolveRuntimeConfig = loadRuntimeConfig;
export const createRuntimeConfig = loadRuntimeConfig;
export const getRuntimeConfig = loadRuntimeConfig;

/** Representación segura para logs: nunca incluye la contraseña SASL. */
export function toSafeRuntimeConfig(
  config: RuntimeConfig,
): Record<string, unknown> {
  return {
    nodeEnv: config.nodeEnv,
    api: {
      host: config.api.host,
      port: config.api.port,
      basePath: config.api.basePath,
      baseUrl: config.api.baseUrl,
      apiUrl: config.api.apiUrl,
      corsOrigin: config.api.corsOrigin,
      sse: { ...config.api.sse },
    },
    kafka: toSafeKafkaRuntimeConfig(config.kafka),
  };
}

export const toPublicRuntimeConfig = toSafeRuntimeConfig;

function firstEnvironmentValue(
  environment: NodeJS.ProcessEnv,
  keys: readonly string[],
): string | undefined {
  for (const key of keys) {
    const value = environment[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function nonEmptyOr(
  value: string | undefined,
  fallback: string,
): string {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : fallback;
}

function normalizeHost(
  value: string | undefined,
  fallback: string,
): string {
  const candidate = nonEmptyOr(value, fallback)
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/g, '');
  return candidate.length > 0 ? candidate : fallback;
}

function normalizePort(
  value: number | undefined,
  fallback: number,
): number {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value > 0 &&
    value <= 65_535
    ? value
    : fallback;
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

function normalizeBasePath(
  value: string | undefined,
  fallback: string,
): string {
  const candidate = nonEmptyOr(value, fallback)
    .replace(/^\/+/g, '')
    .replace(/\/+$/g, '');
  return candidate.length > 0 ? candidate : fallback;
}

function normalizeBaseUrl(
  value: string | undefined,
  fallback: string,
): string {
  const configured = nonEmptyOr(value, fallback);
  const withProtocol = /^https?:\/\//i.test(configured)
    ? configured
    : `http://${configured}`;
  const normalized = withProtocol.replace(/\/+$/g, '');
  return normalized.length > 0 ? normalized : fallback;
}

function buildApiUrl(
  baseUrl: string,
  basePath: string,
  explicitApiUrl: string | undefined,
): string {
  const configuredApiUrl = nonEmptyOr(explicitApiUrl, '');
  if (configuredApiUrl.length > 0) {
    return normalizeBaseUrl(configuredApiUrl, baseUrl);
  }

  if (basePath.length === 0) {
    return baseUrl;
  }

  const suffix = `/${basePath}`;
  return baseUrl.endsWith(suffix) ? baseUrl : `${baseUrl}${suffix}`;
}

function buildDefaultBaseUrl(host: string, port: number): string {
  const publicHost =
    host === '0.0.0.0' || host === '::' || host === '[::]'
      ? 'localhost'
      : host;
  const formattedHost =
    publicHost.includes(':') && !publicHost.startsWith('[')
      ? `[${publicHost}]`
      : publicHost;

  return `http://${formattedHost}:${port}`;
}

function normalizeCorsOrigins(
  value: string | string[] | undefined,
): string[] {
  const rawValues = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];
  const origins = rawValues
    .flatMap((entry) => String(entry).split(','))
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);

  return origins.length > 0
    ? [...new Set(origins)]
    : [DEFAULT_CORS_ORIGIN];
}

function positiveIntegerOr(
  value: number | undefined,
  fallback: number,
): number {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value > 0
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

function parseOptionalBoolean(
  value: string | undefined,
): boolean | undefined {
  if (value === undefined) {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();
  if (['true', '1', 'yes', 'on'].includes(normalized)) {
    return true;
  }
  if (['false', '0', 'no', 'off'].includes(normalized)) {
    return false;
  }
  return undefined;
}

function parseKafkaSaslMechanism(
  value: string,
): KafkaSaslMechanism | null {
  const normalized = value.trim().toLowerCase();
  if (
    normalized === 'plain' ||
    normalized === 'scram-sha-256' ||
    normalized === 'scram-sha-512'
  ) {
    return normalized;
  }
  return null;
}