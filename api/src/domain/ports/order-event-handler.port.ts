import { OrderEvent } from '../models/order-event.model';

/**
 * Puerto de entrada para entregar los eventos consumidos a la lógica de
 * aplicación.
 *
 * El adaptador de mensajería invoca este contrato después de decodificar y
 * validar el mensaje. El consumidor considera procesado el evento únicamente
 * cuando la operación termina sin lanzar un error; por eso la confirmación
 * del offset depende de esta frontera y no del bucle de Kafka.
 */
export interface OrderEventHandlerPort {
  /**
   * Aplica un evento al estado visible para los clientes.
   *
   * La implementación decide si el evento actualiza el feed, se descarta por
   * duplicado o pertenece a una versión anterior. Puede resolver de forma
   * síncrona o asíncrona, pero debe propagar cualquier fallo para evitar que
   * el adaptador confirme un offset que todavía no fue procesado.
   */
  handle(event: OrderEvent): void | Promise<void>;
}

/**
 * Token de inyección para registrar el manejador de eventos consumidos sin
 * introducir decoradores ni tipos del framework en el dominio.
 */
export const ORDER_EVENT_HANDLER_PORT = Symbol('ORDER_EVENT_HANDLER_PORT');

/** Alias corto para la configuración del composition root. */
export const ORDER_EVENT_HANDLER = ORDER_EVENT_HANDLER_PORT;

/**
 * Valor homónimo del contrato para enlazar el puerto en el composition root.
 * Las implementaciones deben declarar el método handle y conservar la
 * semántica de confirmación descrita por el puerto.
 */
export const OrderEventHandlerPort = ORDER_EVENT_HANDLER_PORT;