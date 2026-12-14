import { OrderEvent } from './order-event.model';

export interface OrderRowViewModel {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: string;
  readonly customerName: string;
  readonly version: number;
  readonly occurredAt: string;
}

export type OrderRow = OrderRowViewModel;

export function createOrderRowViewModel(event: OrderEvent): OrderRowViewModel {
  return {
    eventId: event.eventId,
    orderId: event.orderId,
    status: event.status,
    customerName: event.customerName,
    version: event.version,
    occurredAt: event.occurredAt,
  };
}

export const toOrderRowViewModel = createOrderRowViewModel;

export function compareOrderRows(
  left: OrderRowViewModel,
  right: OrderRowViewModel,
): number {
  const leftTime = Date.parse(left.occurredAt);
  const rightTime = Date.parse(right.occurredAt);

  if (Number.isFinite(leftTime) && Number.isFinite(rightTime) && leftTime !== rightTime) {
    return rightTime - leftTime;
  }

  const orderComparison = left.orderId.localeCompare(right.orderId);
  return orderComparison !== 0 ? orderComparison : right.version - left.version;
}

export function upsertOrderRow(
  rows: readonly OrderRowViewModel[],
  event: OrderEvent,
): readonly OrderRowViewModel[] {
  const currentIndex = rows.findIndex((row) => row.orderId === event.orderId);

  if (currentIndex >= 0 && event.version < rows[currentIndex].version) {
    return rows;
  }

  const nextRow = createOrderRowViewModel(event);
  const nextRows = [...rows];

  if (currentIndex >= 0) {
    nextRows[currentIndex] = nextRow;
  } else {
    nextRows.push(nextRow);
  }

  return nextRows.sort(compareOrderRows);
}