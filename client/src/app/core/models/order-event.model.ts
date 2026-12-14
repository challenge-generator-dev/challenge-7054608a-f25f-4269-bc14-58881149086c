export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: string;
  readonly customerName: string;
  readonly version: number;
  readonly occurredAt: string;
}

export type OrderSnapshot = OrderEvent;
export type NormalizedOrderEvent = OrderEvent;
export type LiveOrderEvent = OrderEvent;

export const ORDER_EVENT_FIELDS = [
  'eventId',
  'orderId',
  'status',
  'customerName',
  'version',
  'occurredAt',
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isOrderEvent(value: unknown): value is OrderEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    hasText(value['eventId']) &&
    hasText(value['orderId']) &&
    hasText(value['status']) &&
    typeof value['customerName'] === 'string' &&
    typeof value['version'] === 'number' &&
    Number.isInteger(value['version']) &&
    value['version'] >= 0 &&
    hasText(value['occurredAt'])
  );
}

export function normalizeOrderEvent(value: unknown): OrderEvent | null {
  if (!isOrderEvent(value)) {
    return null;
  }

  return Object.freeze({
    eventId: value.eventId.trim(),
    orderId: value.orderId.trim(),
    status: value.status.trim(),
    customerName: value.customerName.trim(),
    version: value.version,
    occurredAt: value.occurredAt.trim(),
  });
}

export function parseOrderEventPayload(payload: string): OrderEvent | null {
  try {
    return normalizeOrderEvent(JSON.parse(payload) as unknown);
  } catch {
    return null;
  }
}