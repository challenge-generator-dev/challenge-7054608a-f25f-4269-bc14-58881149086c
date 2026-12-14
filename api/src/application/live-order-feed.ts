// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { OrderEvent } from '../domain/models/order-event.model';
import { OrderListener } from '../domain/models/order-listener.model';
import { OrderSnapshot } from '../domain/models/order-snapshot.model';
import { OrderEventHandlerPort } from '../domain/ports/order-event-handler.port';

/**
 * Mantiene el estado vigente de las órdenes y lo distribuye a los listeners
 * SSE activos.
 *
 * TODO(reto): aplicar los eventos recibidos, descartar duplicados y versiones
 * antiguas, entregar el estado vigente al suscribir un listener y difundir
 * cada nuevo snapshot sin que un listener defectuoso afecte a los demás.
 */
export class LiveOrderFeed implements OrderEventHandlerPort {
  private readonly listeners = new Set<OrderListener>();
  private readonly snapshotsByOrder = new Map<string, OrderSnapshot>();

  async handle(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): LiveOrderFeed.handle');
  }

  subscribe(listener: OrderListener): () => void {
    throw new Error('TODO(reto): LiveOrderFeed.subscribe');
  }

  unsubscribe(listener: OrderListener | string): void {
    throw new Error('TODO(reto): LiveOrderFeed.unsubscribe');
  }

  addListener(listener: OrderListener): () => void {
    throw new Error('TODO(reto): addListener');
  }

  removeListener(listener: OrderListener | string): void {
    throw new Error('TODO(reto): removeListener');
  }

  getSnapshot(orderId: string): OrderSnapshot | undefined {
    throw new Error('TODO(reto): LiveOrderFeed.getSnapshot');
  }
}