import {
  OrderEvent,
  OrderEventProps,
  assertOrderEvent,
  isOrderEvent,
  toOrderEventProps,
} from './order-event.model';

/**
 * Vista materializada del último evento aplicado a un pedido.
 *
 * La forma coincide con OrderEvent para que pueda emitirse directamente como
 * data de un evento SSE, sin transformaciones en la capa HTTP.
 */

export interface OrderSnapshotProps {
  eventId: string;
  orderId: string;
  status: string;
  customerName: string;
  version: number;
  occurredAt: string;
}

export class OrderSnapshot {
  eventId: string;
  orderId: string;
  status: string;
  customerName: string;
  version: number;
  occurredAt: string;

  constructor();
  constructor(props: OrderSnapshotProps);
  constructor(
    eventId: string,
    orderId: string,
    status: string,
    customerName: string,
    version: number,
    occurredAt: string,
  );
  constructor(
    propsOrEventId: OrderSnapshotProps | string = '',
    orderId = '',
    status = '',
    customerName = '',
    version = 0,
    occurredAt = '',
  ) {
    const props: OrderSnapshotProps =
      typeof propsOrEventId === 'string'
        ? {
            eventId: propsOrEventId,
            orderId,
            status,
            customerName,
            version,
            occurredAt,
          }
        : propsOrEventId;

    this.eventId = props.eventId;
    this.orderId = props.orderId;
    this.status = props.status;
    this.customerName = props.customerName;
    this.version = props.version;
    this.occurredAt = props.occurredAt;
  }

  static from(value: unknown): OrderSnapshot {
    assertOrderSnapshot(value);
    return new OrderSnapshot(value);
  }

  static fromOrderEvent(event: OrderEventProps): OrderSnapshot {
    assertOrderEvent(event);
    return new OrderSnapshot(toOrderEventProps(event));
  }

  static is(value: unknown): value is OrderSnapshot {
    return isOrderSnapshot(value);
  }
}

export function createOrderSnapshot(
  props: OrderSnapshotProps,
): OrderSnapshot {
  return OrderSnapshot.from(props);
}

export function isOrderSnapshot(value: unknown): value is OrderSnapshot {
  return isOrderEvent(value);
}

export function assertOrderSnapshot(
  value: unknown,
): asserts value is OrderSnapshotProps {
  if (!isOrderSnapshot(value)) {
    throw new TypeError(
      'OrderSnapshot inválido: debe contener el mismo contrato que OrderEvent.',
    );
  }
}

/**
 * Regla de aplicación del feed: la primera versión se acepta; después solo
 * avanzan versiones estrictamente mayores y nunca se reprocesa un eventId.
 */
export function shouldApplyOrderEvent(
  current: OrderSnapshotProps | null | undefined,
  candidate: OrderEventProps,
): boolean {
  if (!current) {
    return true;
  }
  if (current.eventId === candidate.eventId) {
    return false;
  }
  if (current.orderId !== candidate.orderId) {
    return false;
  }
  return candidate.version > current.version;
}

export function applyOrderEvent(
  current: OrderSnapshotProps | null | undefined,
  candidate: OrderEventProps,
): OrderSnapshot {
  if (!shouldApplyOrderEvent(current, candidate)) {
    return current
      ? new OrderSnapshot(toSnapshotProps(current))
      : OrderSnapshot.fromOrderEvent(candidate);
  }
  return OrderSnapshot.fromOrderEvent(candidate);
}

export function isSameOrderSnapshot(
  left: OrderSnapshotProps,
  right: OrderSnapshotProps,
): boolean {
  return (
    left.eventId === right.eventId &&
    left.orderId === right.orderId &&
    left.status === right.status &&
    left.customerName === right.customerName &&
    left.version === right.version &&
    left.occurredAt === right.occurredAt
  );
}

export function toSnapshotProps(
  snapshot: OrderSnapshotProps,
): OrderSnapshotProps {
  return {
    eventId: snapshot.eventId,
    orderId: snapshot.orderId,
    status: snapshot.status,
    customerName: snapshot.customerName,
    version: snapshot.version,
    occurredAt: snapshot.occurredAt,
  };
}

export function toOrderEventFromSnapshot(
  snapshot: OrderSnapshotProps,
): OrderEvent {
  assertOrderSnapshot(snapshot);
  return new OrderEvent(toSnapshotProps(snapshot));
}