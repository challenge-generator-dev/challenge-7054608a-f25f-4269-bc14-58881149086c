import { OrderSnapshot } from './order-snapshot.model';
import type { OrderSnapshotProps } from './order-snapshot.model';

/**
 * Una suscripción activa al flujo de eventos de pedidos.
 *
 * El modelo no conoce Server-Sent Events ni objetos HTTP. La capa de
 * infraestructura entrega un manejador y el dominio sólo se encarga de
 * mantener la identidad, el filtro opcional por pedido y el ciclo de vida de
 * la suscripción.
 */
export type OrderListenerStatus = 'active' | 'closed';

export type OrderListenerPayload = OrderSnapshot | OrderSnapshotProps;

export type OrderListenerHandler = (
  snapshot: OrderSnapshot,
) => void | Promise<void>;

export type OrderListenerCloseHandler = (listener: OrderListener) => void;

export interface OrderListenerOptions {
  id?: string;
  listenerId?: string;
  orderId?: string | null;
  active?: boolean;
  connectedAt?: string | Date;
  handler?: OrderListenerHandler;
  callback?: OrderListenerHandler;
  onEvent?: OrderListenerHandler;
  onClose?: OrderListenerCloseHandler;
  metadata?: Readonly<Record<string, unknown>>;
}

export interface OrderListenerSnapshot {
  id: string;
  orderId: string | null;
  active: boolean;
  status: OrderListenerStatus;
  connectedAt: string;
  lastEventId: string | null;
  lastVersion: number | null;
}

let listenerSequence = 0;

export class OrderListener {
  id: string;
  listenerId: string;
  orderId: string | null;
  handler: OrderListenerHandler;
  active: boolean;
  closed: boolean;
  status: OrderListenerStatus;
  connectedAt: string;
  createdAt: string;
  lastEventId: string | null;
  lastVersion: number | null;
  lastEventVersion: number | null;
  metadata: Readonly<Record<string, unknown>>;
  onClose: OrderListenerCloseHandler | null;

  constructor(
    options?: OrderListenerOptions,
    handler?: OrderListenerHandler,
  );
  constructor(
    handler: OrderListenerHandler,
    listenerId?: string,
    orderId?: string | null,
  );
  constructor(
    listenerId: string,
    handler: OrderListenerHandler,
    orderId?: string | null,
  );
  constructor(
    optionsOrHandlerOrId:
      | OrderListenerOptions
      | OrderListenerHandler
      | string = {},
    handlerOrId?: OrderListenerHandler | string,
    orderId: string | null = null,
  ) {
    const options = resolveOptions(
      optionsOrHandlerOrId,
      handlerOrId,
      orderId,
    );
    const now = new Date().toISOString();
    const connectedAt = normalizeTimestamp(options.connectedAt) ?? now;
    const active = options.active ?? true;

    this.id = nonEmptyOr(options.id ?? options.listenerId, nextListenerId());
    this.listenerId = this.id;
    this.orderId = normalizeOrderId(options.orderId);
    this.handler =
      options.handler ??
      options.callback ??
      options.onEvent ??
      (() => undefined);
    this.active = active;
    this.closed = !active;
    this.status = active ? 'active' : 'closed';
    this.connectedAt = connectedAt;
    this.createdAt = connectedAt;
    this.lastEventId = null;
    this.lastVersion = null;
    this.lastEventVersion = null;
    this.metadata = options.metadata ? { ...options.metadata } : {};
    this.onClose = options.onClose ?? null;
  }

  static from(value: unknown): OrderListener {
    if (value instanceof OrderListener) {
      return value;
    }
    if (!isRecord(value)) {
      throw new TypeError('OrderListener requiere un objeto de configuración.');
    }

    const handler = firstFunction(
      value.handler,
      value.callback,
      value.onEvent,
      value.send,
    );

    return new OrderListener({
      id: typeof value.id === 'string' ? value.id : undefined,
      listenerId:
        typeof value.listenerId === 'string' ? value.listenerId : undefined,
      orderId:
        typeof value.orderId === 'string' || value.orderId === null
          ? value.orderId
          : undefined,
      active: typeof value.active === 'boolean' ? value.active : undefined,
      connectedAt:
        typeof value.connectedAt === 'string' ||
        value.connectedAt instanceof Date
          ? value.connectedAt
          : undefined,
      handler: handler as OrderListenerHandler | undefined,
      metadata: isRecord(value.metadata) ? value.metadata : undefined,
    });
  }

  static is(value: unknown): value is OrderListener {
    return isOrderListener(value);
  }

  isActive(): boolean {
    return this.active && !this.closed;
  }

  isClosed(): boolean {
    return this.closed || !this.active;
  }

  accepts(orderId: string): boolean {
    return this.orderId === null || this.orderId === orderId;
  }

  matches(orderId: string): boolean {
    return this.accepts(orderId);
  }

  isForOrder(orderId: string): boolean {
    return this.orderId === orderId;
  }

  setHandler(handler: OrderListenerHandler): void {
    if (typeof handler !== 'function') {
      throw new TypeError('El manejador del listener debe ser una función.');
    }
    this.handler = handler;
  }

  /**
   * Entrega un snapshot si la suscripción sigue activa y el pedido pasa el
   * filtro. Devuelve false cuando el evento se descarta sin invocar el
   * manejador; los errores del consumidor se propagan al emisor.
   */
  async send(payload: OrderListenerPayload): Promise<boolean> {
    if (!this.isActive()) {
      return false;
    }

    const snapshot =
      payload instanceof OrderSnapshot
        ? payload
        : new OrderSnapshot(payload);

    if (!this.accepts(snapshot.orderId)) {
      return false;
    }

    await this.handler(snapshot);
    this.lastEventId = snapshot.eventId;
    this.lastVersion = snapshot.version;
    this.lastEventVersion = snapshot.version;
    return true;
  }

  async deliver(payload: OrderListenerPayload): Promise<boolean> {
    return this.send(payload);
  }

  async notify(payload: OrderListenerPayload): Promise<boolean> {
    return this.send(payload);
  }

  async emit(payload: OrderListenerPayload): Promise<boolean> {
    return this.send(payload);
  }

  async handle(payload: OrderListenerPayload): Promise<boolean> {
    return this.send(payload);
  }

  activate(): void {
    this.active = true;
    this.closed = false;
    this.status = 'active';
  }

  close(): void {
    if (this.closed) {
      return;
    }

    this.active = false;
    this.closed = true;
    this.status = 'closed';
    this.onClose?.(this);
  }

  unsubscribe(): void {
    this.close();
  }

  deactivate(): void {
    this.close();
  }

  snapshot(): OrderListenerSnapshot {
    return {
      id: this.id,
      orderId: this.orderId,
      active: this.isActive(),
      status: this.status,
      connectedAt: this.connectedAt,
      lastEventId: this.lastEventId,
      lastVersion: this.lastVersion,
    };
  }

  toJSON(): OrderListenerSnapshot {
    return this.snapshot();
  }
}

export function createOrderListener(
  options?: OrderListenerOptions,
  handler?: OrderListenerHandler,
): OrderListener;
export function createOrderListener(
  handler: OrderListenerHandler,
  listenerId?: string,
  orderId?: string | null,
): OrderListener;
export function createOrderListener(
  listenerId: string,
  handler: OrderListenerHandler,
  orderId?: string | null,
): OrderListener;
export function createOrderListener(
  optionsOrHandlerOrId:
    | OrderListenerOptions
    | OrderListenerHandler
    | string = {},
  handlerOrId?: OrderListenerHandler | string,
  orderId: string | null = null,
): OrderListener {
  if (typeof optionsOrHandlerOrId === 'string') {
    if (typeof handlerOrId !== 'function') {
      throw new TypeError('OrderListener requiere un manejador de eventos.');
    }
    return new OrderListener(optionsOrHandlerOrId, handlerOrId, orderId);
  }

  if (typeof optionsOrHandlerOrId === 'function') {
    return new OrderListener(
      optionsOrHandlerOrId,
      typeof handlerOrId === 'string' ? handlerOrId : undefined,
      orderId,
    );
  }

  return new OrderListener(
    optionsOrHandlerOrId,
    typeof handlerOrId === 'function' ? handlerOrId : undefined,
  );
}

export function isOrderListener(value: unknown): value is OrderListener {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.listenerId === 'string' &&
    typeof value.active === 'boolean' &&
    typeof value.send === 'function' &&
    typeof value.close === 'function'
  );
}

function resolveOptions(
  optionsOrHandlerOrId: OrderListenerOptions | OrderListenerHandler | string,
  handlerOrId: OrderListenerHandler | string | undefined,
  orderId: string | null,
): OrderListenerOptions {
  if (typeof optionsOrHandlerOrId === 'string') {
    return {
      id: optionsOrHandlerOrId,
      orderId,
      handler:
        typeof handlerOrId === 'function' ? handlerOrId : undefined,
    };
  }

  if (typeof optionsOrHandlerOrId === 'function') {
    return {
      id: typeof handlerOrId === 'string' ? handlerOrId : undefined,
      orderId,
      handler: optionsOrHandlerOrId,
    };
  }

  return {
    ...optionsOrHandlerOrId,
    handler:
      optionsOrHandlerOrId.handler ??
      optionsOrHandlerOrId.callback ??
      optionsOrHandlerOrId.onEvent ??
      (typeof handlerOrId === 'function' ? handlerOrId : undefined),
  };
}

function firstFunction(...values: unknown[]): unknown {
  return values.find((value) => typeof value === 'function');
}

function nextListenerId(): string {
  listenerSequence += 1;
  return `order-listener-${Date.now().toString(36)}-${listenerSequence}`;
}

function normalizeOrderId(value: string | null | undefined): string | null {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : null;
}

function normalizeTimestamp(
  value: string | Date | undefined,
): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  return typeof value === 'string' && value.trim().length > 0
    ? value
    : null;
}

function nonEmptyOr(value: string | undefined, fallback: string): string {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}