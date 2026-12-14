import { InjectionToken } from '@angular/core';

/** Base de la API de pedidos consumida por el navegador. */
export const ORDERS_API_BASE_URL = 'http://localhost:3000/api';

/** Ruta del contrato SSE de eventos de pedidos. */
export const ORDER_EVENTS_PATH = '/orders/events';

/** URL completa del stream de eventos de pedidos. */
export const ORDER_EVENTS_URL = `${ORDERS_API_BASE_URL}${ORDER_EVENTS_PATH}`;

/** Alias semántico usado por el adaptador SSE. */
export const SSE_ORDER_EVENTS_URL = ORDER_EVENTS_URL;

/** Configuración de conexión al stream SSE. */
export interface SseEndpointConfig {
  readonly url: string;
  readonly withCredentials: boolean;
  readonly reconnectDelayMs?: number;
}

/** Opciones de conexión, con la misma forma que la configuración. */
export type SseEndpointOptions = SseEndpointConfig;

/** Configuración por defecto: sin credenciales y con reintento de 3 segundos. */
export const DEFAULT_SSE_ENDPOINT_CONFIG: SseEndpointConfig = Object.freeze({
  url: ORDER_EVENTS_URL,
  withCredentials: false,
  reconnectDelayMs: 3000,
});

/** Configuración activa expuesta como constante para los consumidores del adaptador. */
export const sseEndpointConfig: SseEndpointConfig = DEFAULT_SSE_ENDPOINT_CONFIG;

/**
 * Normaliza la URL base recibida y devuelve la URL completa del stream.
 * Evita barras finales duplicadas y no repite el path si ya está presente.
 */
export function resolveOrderEventsUrl(
  baseUrl: string = ORDERS_API_BASE_URL,
): string {
  const normalizedBaseUrl = baseUrl.trim().replace(/\/+$/, '');

  if (normalizedBaseUrl.length === 0) {
    return ORDER_EVENTS_URL;
  }

  if (normalizedBaseUrl.endsWith(ORDER_EVENTS_PATH)) {
    return normalizedBaseUrl;
  }

  return `${normalizedBaseUrl}${ORDER_EVENTS_PATH}`;
}

/** Token de inyección para sobrescribir la configuración SSE. */
export const SSE_ENDPOINT_CONFIG = new InjectionToken<SseEndpointConfig>(
  'SSE_ENDPOINT_CONFIG',
  {
    providedIn: 'root',
    factory: () => DEFAULT_SSE_ENDPOINT_CONFIG,
  },
);

/** Alias de compatibilidad del token de configuración. */
export const SSE_ENDPOINT_CONFIG_TOKEN = SSE_ENDPOINT_CONFIG;