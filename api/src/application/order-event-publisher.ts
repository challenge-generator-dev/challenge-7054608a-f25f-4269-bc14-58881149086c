// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { OrderEventPublishError } from '../domain/models/order-event-publish-error.model';
import { OrderEvent } from '../domain/models/order-event.model';
import {
  PublishOrderEventCommand,
  validatePublishOrderEventCommand,
} from '../domain/models/publish-order-event-command.model';
import type { OrderEventTransportPort } from '../domain/ports/order-event-transport.port';

/**
 * Caso de uso que valida y publica cambios de estado de una orden.
 *
 * El publisher no conoce Kafka: delega el envío en el puerto de transporte y
 * solo resuelve cuando ese puerto confirma la publicación. Cualquier fallo del
 * transporte se traduce a OrderEventPublishError para no reportar éxito.
 */
export class OrderEventPublisher {
  constructor(private readonly transport: OrderEventTransportPort) {
    if (!transport || typeof transport.publish !== 'function') {
      throw new TypeError(
        'OrderEventPublisher requiere un OrderEventTransportPort con operación publish.',
      );
    }
  }

  async publish(command: PublishOrderEventCommand): Promise<void> {
    throw new Error('TODO(reto): publish');
  }
}