import { OrderEvent } from '../models/order-event.model';

/**
 * Puerto de salida para transportar eventos de pedidos al sistema de
 * mensajería.
 *
 * La capa de aplicación depende únicamente de este contrato: no conoce
 * KafkaJS, brokers, topics ni detalles de serialización. La promesa debe
 * resolverse solo cuando el transporte confirma la publicación; cualquier
 * nack, timeout o indisponibilidad debe rechazar la operación para que el
 * caso de uso no reporte un éxito que el broker no confirmó.
 */
export interface OrderEventTransportPort {
  /**
   * Publica el evento canónico y espera la confirmación del transporte.
   *
   * @param event evento de dominio ya validado y listo para serializar.
   * @throws un error de publicación cuando el evento no pudo confirmarse.
   */
  publish(event: OrderEvent): Promise<void>;
}

/**
 * Token de inyección para enlazar el puerto con su adaptador de
 * infraestructura sin acoplar el dominio a un contenedor concreto.
 */
export const ORDER_EVENT_TRANSPORT_PORT = Symbol(
  'ORDER_EVENT_TRANSPORT_PORT',
);

/** Alias corto para la configuración del composition root. */
export const ORDER_EVENT_TRANSPORT = ORDER_EVENT_TRANSPORT_PORT;

/**
 * Valor homónimo del contrato: permite usar el nombre del puerto como token
 * en módulos de inyección sin convertir el dominio en una dependencia de
 * NestJS. En el código de aplicación debe seguir usándose como tipo.
 */
export const OrderEventTransportPort = ORDER_EVENT_TRANSPORT_PORT;