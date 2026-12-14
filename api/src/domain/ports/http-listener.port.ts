/**
 * Puerto de entrada para controlar el servidor HTTP del proceso.
 *
 * El caso de uso de arranque decide cuándo abrir y cerrar el listener; la
 * implementación concreta puede usar NestJS, Express u otro servidor sin que
 * el dominio conozca esos detalles.
 */
export const HTTP_LISTENER_PORT = Symbol('HTTP_LISTENER_PORT');
export const HTTP_LISTENER = HTTP_LISTENER_PORT;

export interface HttpListenerEndpoint {
  host: string;
  port: number;
  baseUrl: string;
}

export interface HttpListenerStartOptions {
  host?: string;
  port?: number;
}

export interface HttpListenerPort {
  /**
   * Abre el servidor. Los argumentos permiten que el composition root fije el
   * endpoint local; una implementación también puede ignorarlos si ya fue
   * configurada por constructor.
   */
  start(port?: number, host?: string): Promise<void>;

  /** Cierra el servidor de forma idempotente. */
  stop(): Promise<void>;

  /** Informa si el socket HTTP está aceptando conexiones. */
  isListening(): boolean;

  /** Datos opcionales del endpoint efectivo para health y logging. */
  getEndpoint?(): HttpListenerEndpoint | null;
  getAddress?(): string | null;
}

export function isHttpListenerActive(listener: HttpListenerPort): boolean {
  return listener.isListening();
}

export function getHttpListenerEndpoint(
  listener: HttpListenerPort,
): HttpListenerEndpoint | null {
  if (typeof listener.getEndpoint === 'function') {
    return listener.getEndpoint();
  }

  if (typeof listener.getAddress === 'function') {
    const address = listener.getAddress();
    if (address !== null) {
      return {
        host: '0.0.0.0',
        port: 0,
        baseUrl: address,
      };
    }
  }

  return null;
}

export function isHttpListenerPort(
  value: unknown,
): value is HttpListenerPort {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<HttpListenerPort>;
  return (
    typeof candidate.start === 'function' &&
    typeof candidate.stop === 'function' &&
    typeof candidate.isListening === 'function'
  );
}