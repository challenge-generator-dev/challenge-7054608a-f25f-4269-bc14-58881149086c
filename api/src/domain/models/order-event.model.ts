/**
 * Evento de pedido compartido por Kafka, los casos de uso y el canal SSE.
 *
 * Los campos son deliberadamente simples y serializables: el mismo contrato
 * viaja como valor del mensaje Kafka y como contenido de OrderSnapshot.
 */

export type OrderEventStatus = string;

export interface OrderEventProps {
  eventId: string;
  orderId: string;
  status: OrderEventStatus;
  customerName: string;
  version: number;
  occurredAt: string;
}

export class OrderEvent {
  eventId: string;
  orderId: string;
  status: OrderEventStatus;
  customerName: string;
  version: number;
  occurredAt: string;

  constructor();
  constructor(props: OrderEventProps);
  constructor(
    eventId: string,
    orderId: string,
    status: OrderEventStatus,
    customerName: string,
    version: number,
    occurredAt: string,
  );
  constructor(
    propsOrEventId: OrderEventProps | string = '',
    orderId = '',
    status = '',
    customerName = '',
    version = 0,
    occurredAt = '',
  ) {
    const props: OrderEventProps =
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

  static from(value: unknown): OrderEvent {
    assertOrderEvent(value);
    return new OrderEvent(value);
  }

  static create(props: OrderEventProps): OrderEvent {
    return OrderEvent.from(props);
  }

  static is(value: unknown): value is OrderEvent {
    return isOrderEvent(value);
  }

  static compareVersions(
    left: Pick<OrderEventProps, 'version'>,
    right: Pick<OrderEventProps, 'version'>,
  ): number {
    return left.version - right.version;
  }
}

export function createOrderEvent(props: OrderEventProps): OrderEvent {
  return OrderEvent.from(props);
}

export function isOrderEvent(value: unknown): value is OrderEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value.eventId) &&
    isNonEmptyString(value.orderId) &&
    isNonEmptyString(value.status) &&
    typeof value.customerName === 'string' &&
    typeof value.version === 'number' &&
    Number.isInteger(value.version) &&
    value.version >= 0 &&
    isNonEmptyString(value.occurredAt)
  );
}

export function assertOrderEvent(
  value: unknown,
): asserts value is OrderEventProps {
  if (!isOrderEvent(value)) {
    throw new TypeError(
      'OrderEvent inválido: se requieren eventId, orderId, status, customerName, version y occurredAt.',
    );
  }
}

/**
 * Determina si un evento entrante debe reemplazar al vigente.
 *
 * Un eventId repetido representa una reentrega; una versión menor o igual
 * representa información vieja aunque el identificador sea diferente.
 */
export function shouldReplaceOrderEvent(
  current: OrderEventProps | null | undefined,
  candidate: OrderEventProps,
): boolean {
  if (!current) {
    return true;
  }
  if (current.eventId === candidate.eventId) {
    return false;
  }
  return candidate.version > current.version;
}

export function isSameOrderEvent(
  left: OrderEventProps,
  right: OrderEventProps,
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

export function toOrderEventProps(event: OrderEventProps): OrderEventProps {
  return {
    eventId: event.eventId,
    orderId: event.orderId,
    status: event.status,
    customerName: event.customerName,
    version: event.version,
    occurredAt: event.occurredAt,
  };
}

export function cloneOrderEvent(event: OrderEventProps): OrderEvent {
  return new OrderEvent(toOrderEventProps(event));
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}