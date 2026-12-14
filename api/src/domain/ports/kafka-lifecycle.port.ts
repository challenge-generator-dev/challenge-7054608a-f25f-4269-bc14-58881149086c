/**
 * Puerto de salida para gobernar el ciclo de vida de Kafka.
 *
 * La aplicación sólo necesita iniciar los recursos, consultar si siguen
 * activos y detenerlos. Los detalles de conexión, productores, consumidores y
 * reintentos permanecen en el adaptador de infraestructura.
 */
export const KAFKA_LIFECYCLE_PORT = Symbol('KAFKA_LIFECYCLE_PORT');
export const KAFKA_LIFECYCLE = KAFKA_LIFECYCLE_PORT;

export type KafkaLifecycleStatus =
  | 'unknown'
  | 'starting'
  | 'running'
  | 'degraded'
  | 'stopped';

export interface KafkaLifecycleSnapshot {
  status: KafkaLifecycleStatus;
  running: boolean;
  available: boolean;
}

export interface KafkaLifecyclePort {
  /** Inicia y deja disponibles los recursos Kafka requeridos por el proceso. */
  start(): Promise<void>;

  /** Detiene los recursos de forma idempotente y libera sus conexiones. */
  stop(): Promise<void>;

  /** Indica si el ciclo de vida se encuentra activo. */
  isRunning(): boolean;

  /** Alias opcionales que un adaptador puede exponer para observabilidad. */
  isAvailable?(): boolean;
  isConnected?(): boolean;
  isReady?(): boolean;
  getStatus?(): KafkaLifecycleStatus;
}

/**
 * Lectura tolerante del estado para health checks y composition roots.
 * Se prefiere la semántica específica de disponibilidad cuando existe y se
 * usa isRunning como contrato mínimo común.
 */
export function isKafkaLifecycleAvailable(
  lifecycle: KafkaLifecyclePort,
): boolean {
  if (typeof lifecycle.isAvailable === 'function') {
    return lifecycle.isAvailable();
  }
  if (typeof lifecycle.isConnected === 'function') {
    return lifecycle.isConnected();
  }
  if (typeof lifecycle.isReady === 'function') {
    return lifecycle.isReady();
  }
  return lifecycle.isRunning();
}

export function isKafkaLifecycleRunning(
  lifecycle: KafkaLifecyclePort,
): boolean {
  return lifecycle.isRunning();
}

export function getKafkaLifecycleSnapshot(
  lifecycle: KafkaLifecyclePort,
): KafkaLifecycleSnapshot {
  const running = isKafkaLifecycleRunning(lifecycle);
  const available = isKafkaLifecycleAvailable(lifecycle);
  const explicitStatus =
    typeof lifecycle.getStatus === 'function'
      ? lifecycle.getStatus()
      : null;

  return {
    status:
      explicitStatus ??
      (available ? 'running' : running ? 'degraded' : 'stopped'),
    running,
    available,
  };
}

export function isKafkaLifecyclePort(
  value: unknown,
): value is KafkaLifecyclePort {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<KafkaLifecyclePort>;
  return (
    typeof candidate.start === 'function' &&
    typeof candidate.stop === 'function' &&
    typeof candidate.isRunning === 'function'
  );
}