// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  ServerRuntimeState,
  ServerRuntimeStateInput,
  createInitialServerRuntimeState,
  isServerReady,
  markRuntimeError,
} from '../domain/models/server-runtime-state.model';
import type { HttpListenerPort } from '../domain/ports/http-listener.port';
import type { KafkaLifecyclePort } from '../domain/ports/kafka-lifecycle.port';

type RuntimeMethod = (...args: any[]) => unknown;

/**
 * Vista estructural de los puertos. Permite que la orquestación dependa del
 * contrato de ciclo de vida sin conocer NestJS, KafkaJS ni sockets concretos.
 */
interface KafkaLifecycleContract {
  connect?: RuntimeMethod;
  start?: RuntimeMethod;
  disconnect?: RuntimeMethod;
  stop?: RuntimeMethod;
  close?: RuntimeMethod;
}

interface HttpListenerContract {
  listen?: RuntimeMethod;
  start?: RuntimeMethod;
  open?: RuntimeMethod;
  close?: RuntimeMethod;
  stop?: RuntimeMethod;
  shutdown?: RuntimeMethod;
}

interface ListenerEndpoint {
  host: string;
  port: number;
  baseUrl: string;
}

export class ApiServer {
  private readonly kafkaLifecycle: KafkaLifecyclePort;
  private readonly httpListener: HttpListenerPort;
  private runtimeState: ServerRuntimeState;
  private running = false;
  private httpListening = false;
  private kafkaConnected = false;
  private starting: Promise<void> | null = null;
  private stopping: Promise<void> | null = null;

  constructor(
    kafkaLifecycle: KafkaLifecyclePort,
    httpListener: HttpListenerPort,
    runtimeState?: ServerRuntimeState | ServerRuntimeStateInput,
  );
  constructor(
    httpListener: HttpListenerPort,
    kafkaLifecycle: KafkaLifecyclePort,
    runtimeState?: ServerRuntimeState | ServerRuntimeStateInput,
  );
  constructor(
    first: KafkaLifecyclePort | HttpListenerPort,
    second: KafkaLifecyclePort | HttpListenerPort,
    runtimeState: ServerRuntimeState | ServerRuntimeStateInput = createInitialServerRuntimeState(),
  ) {
    const firstIsHttp =
      looksLikeHttpListener(first) && !looksLikeKafkaLifecycle(first);

    this.kafkaLifecycle = (firstIsHttp ? second : first) as KafkaLifecyclePort;
    this.httpListener = (firstIsHttp ? first : second) as HttpListenerPort;
    this.runtimeState =
      runtimeState instanceof ServerRuntimeState
        ? runtimeState
        : new ServerRuntimeState(runtimeState);
  }

  /**
   * Arranca Kafka antes de abrir HTTP. Un segundo arranque mientras el
   * servidor está activo se ignora para no duplicar listeners ni sesiones.
   */
  async start(): Promise<void> {
    throw new Error('TODO(reto): start');
  }

  /** Cierra primero el listener HTTP y después desconecta Kafka. */
  async stop(): Promise<void> {
    throw new Error('TODO(reto): stop');
  }

  getState(): ServerRuntimeState {
    return this.runtimeState;
  }

  getRuntimeState(): ServerRuntimeState {
    return this.runtimeState;
  }

  get currentState(): ServerRuntimeState {
    return this.runtimeState;
  }

  isReady(): boolean {
    throw new Error('TODO(reto): isReady');
  }

  isRunning(): boolean {
    return this.running;
  }

  isListening(): boolean {
    return this.httpListening;
  }

  private async startInternal(): Promise<void> {
    throw new Error('TODO(reto): startInternal');
  }

  private async stopInternal(): Promise<void> {
    throw new Error('TODO(reto): stopInternal');
  }

  private async connectKafka(): Promise<void> {
    throw new Error('TODO(reto): connectKafka');
  }

  private async disconnectKafka(): Promise<void> {
    throw new Error('TODO(reto): disconnectKafka');
  }

  private async openHttpListener(): Promise<unknown> {
    throw new Error('TODO(reto): openHttpListener');
  }

  private async closeHttpListener(): Promise<void> {
    throw new Error('TODO(reto): closeHttpListener');
  }
}

function resolveMethod(
  target: object,
  names: string[],
): RuntimeMethod | null {
  const source = target as Record<string, unknown>;
  for (const name of names) {
    const candidate = source[name];
    if (typeof candidate === 'function') {
      return candidate as RuntimeMethod;
    }
  }
  return null;
}

function looksLikeHttpListener(value: unknown): boolean {
  throw new Error('TODO(reto): looksLikeHttpListener');
}

function looksLikeKafkaLifecycle(value: unknown): boolean {
  throw new Error('TODO(reto): looksLikeKafkaLifecycle');
}

function normalizeEndpoint(
  result: unknown,
  state: ServerRuntimeState,
): ListenerEndpoint {
  throw new Error('TODO(reto): normalizeEndpoint');
}

function isValidPort(value: unknown): value is number {
  throw new Error('TODO(reto): isValidPort');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  throw new Error('TODO(reto): isRecord');
}

export default ApiServer;