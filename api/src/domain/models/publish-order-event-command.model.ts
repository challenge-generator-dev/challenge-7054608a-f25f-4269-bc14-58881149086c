import {
  OrderEvent,
  assertOrderEvent,
  isOrderEvent,
  toOrderEventProps,
} from './order-event.model';

/**
 * Entrada de aplicación para solicitar la publicación de un evento.
 *
 * El controlador HTTP valida la petición y la traduce a este comando; el caso
 * de uso puede volver a validarlo antes de construir el evento definitivo.
 */

export interface PublishOrderEventRequest {
  eventId: string;
  orderId: string;
  status: string;
  customerName: string;
  version: number;
  occurredAt: string;
}

export type PublishOrderEventCommandProps = PublishOrderEventRequest;

export class PublishOrderEventCommand {
  eventId: string;
  orderId: string;
  status: string;
  customerName: string;
  version: number;
  occurredAt: string;

  constructor();
  constructor(props: PublishOrderEventCommandProps);
  constructor(
    eventId: string,
    orderId: string,
    status: string,
    customerName: string,
    version: number,
    occurredAt: string,
  );
  constructor(
    propsOrEventId: PublishOrderEventCommandProps | string = '',
    orderId = '',
    status = '',
    customerName = '',
    version = 0,
    occurredAt = '',
  ) {
    const props: PublishOrderEventCommandProps =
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

  static fromRequest(
    request: PublishOrderEventRequest,
  ): PublishOrderEventCommand {
    return new PublishOrderEventCommand(request);
  }

  static fromOrderEvent(event: PublishOrderEventRequest): PublishOrderEventCommand {
    return new PublishOrderEventCommand(toOrderEventProps(event));
  }
}

export function createPublishOrderEventCommand(
  props: PublishOrderEventCommandProps,
): PublishOrderEventCommand {
  assertValidPublishOrderEventCommand(props);
  return new PublishOrderEventCommand(props);
}

export function isPublishOrderEventCommand(
  value: unknown,
): value is PublishOrderEventCommand {
  return isOrderEvent(value);
}

export function assertValidPublishOrderEventCommand(
  value: unknown,
): asserts value is PublishOrderEventCommand {
  assertOrderEvent(value);
}

export function validatePublishOrderEventCommand(value: unknown): string[] {
  if (!isRecord(value)) {
    return ['El comando debe ser un objeto.'];
  }

  const errors: string[] = [];

  if (!isNonEmptyString(value.eventId)) {
    errors.push('eventId es obligatorio.');
  }
  if (!isNonEmptyString(value.orderId)) {
    errors.push('orderId es obligatorio.');
  }
  if (!isNonEmptyString(value.status)) {
    errors.push('status es obligatorio.');
  }
  if (typeof value.customerName !== 'string') {
    errors.push('customerName debe ser una cadena.');
  }
  if (
    typeof value.version !== 'number' ||
    !Number.isInteger(value.version) ||
    value.version < 0
  ) {
    errors.push('version debe ser un entero mayor o igual que cero.');
  }
  if (!isNonEmptyString(value.occurredAt)) {
    errors.push('occurredAt es obligatorio y debe ser una cadena ISO.');
  }

  return errors;
}

/** Convierte la intención de publicación en el evento que viaja por Kafka. */
export function toOrderEvent(
  command: PublishOrderEventCommandProps,
): OrderEvent {
  assertValidPublishOrderEventCommand(command);
  return new OrderEvent(toOrderEventProps(command));
}

export function toPublishOrderEventRequest(
  command: PublishOrderEventCommandProps,
): PublishOrderEventRequest {
  return {
    eventId: command.eventId,
    orderId: command.orderId,
    status: command.status,
    customerName: command.customerName,
    version: command.version,
    occurredAt: command.occurredAt,
  };
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}