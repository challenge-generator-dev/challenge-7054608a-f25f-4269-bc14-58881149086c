/**
 * Error de aplicación para fallos de publicación.
 *
 * Permite distinguir una entrada inválida de una indisponibilidad temporal del
 * broker y conserva la causa original para logging y diagnóstico.
 */

export type KnownOrderEventPublishErrorCode =
  | 'VALIDATION_FAILED'
  | 'KAFKA_NOT_CONNECTED'
  | 'KAFKA_UNAVAILABLE'
  | 'ACK_TIMEOUT'
  | 'SERIALIZATION_FAILED'
  | 'PUBLISH_FAILED'
  | 'UNKNOWN';

export type OrderEventPublishErrorCode =
  | KnownOrderEventPublishErrorCode
  | (string & {});

export interface OrderEventPublishErrorDetails {
  code?: OrderEventPublishErrorCode;
  cause?: unknown;
  eventId?: string;
  orderId?: string;
  topic?: string;
  partition?: number;
  offset?: string;
  retriable?: boolean;
  context?: Readonly<Record<string, unknown>>;
}

const KNOWN_ERROR_CODES: ReadonlySet<string> = new Set([
  'VALIDATION_FAILED',
  'KAFKA_NOT_CONNECTED',
  'KAFKA_UNAVAILABLE',
  'ACK_TIMEOUT',
  'SERIALIZATION_FAILED',
  'PUBLISH_FAILED',
  'UNKNOWN',
]);

export class OrderEventPublishError extends Error {
  readonly code: OrderEventPublishErrorCode;
  readonly kind: OrderEventPublishErrorCode;
  readonly eventId?: string;
  readonly orderId?: string;
  readonly topic?: string;
  readonly partition?: number;
  readonly offset?: string;
  readonly retriable: boolean;
  readonly isRetriable: boolean;
  readonly cause?: unknown;
  readonly context?: Readonly<Record<string, unknown>>;

  constructor(message: string, details?: OrderEventPublishErrorDetails);
  constructor(
    message: string,
    code: OrderEventPublishErrorCode,
    details?: OrderEventPublishErrorDetails,
  );
  constructor(
    message: string,
    code: OrderEventPublishErrorCode,
    cause: unknown,
  );
  constructor(
    code: OrderEventPublishErrorCode,
    message: string,
    details?: OrderEventPublishErrorDetails,
  );
  constructor(
    messageOrCode: string,
    codeOrMessageOrDetails?: OrderEventPublishErrorCode | unknown,
    detailsOrCause?: unknown,
  ) {
    let message = messageOrCode;
    let code: OrderEventPublishErrorCode = 'PUBLISH_FAILED';
    let details: OrderEventPublishErrorDetails = {};

    if (
      isKnownErrorCode(messageOrCode) &&
      typeof codeOrMessageOrDetails === 'string'
    ) {
      code = messageOrCode;
      message = codeOrMessageOrDetails;
      details = normalizeDetails(detailsOrCause);
    } else if (typeof codeOrMessageOrDetails === 'string') {
      code = codeOrMessageOrDetails;
      details = normalizeDetails(detailsOrCause);
    } else if (codeOrMessageOrDetails !== undefined) {
      details = normalizeDetails(codeOrMessageOrDetails);
    }

    super(message);

    const resolvedCode = details.code ?? code;
    const retriable =
      details.retriable ?? isRetriableOrderEventPublishErrorCode(resolvedCode);

    this.name = 'OrderEventPublishError';
    this.code = resolvedCode;
    this.kind = resolvedCode;
    this.eventId = details.eventId;
    this.orderId = details.orderId;
    this.topic = details.topic;
    this.partition = details.partition;
    this.offset = details.offset;
    this.retriable = retriable;
    this.isRetriable = retriable;
    this.cause = details.cause;
    this.context = details.context;

    Object.setPrototypeOf(this, new.target.prototype);
  }

  static validation(
    message: string,
    eventId?: string,
    orderId?: string,
  ): OrderEventPublishError {
    return new OrderEventPublishError(message, {
      code: 'VALIDATION_FAILED',
      eventId,
      orderId,
      retriable: false,
    });
  }

  static notConnected(
    eventId?: string,
    orderId?: string,
  ): OrderEventPublishError {
    return new OrderEventPublishError(
      'Kafka producer is not connected; the event was not acknowledged.',
      {
        code: 'KAFKA_NOT_CONNECTED',
        eventId,
        orderId,
        retriable: true,
      },
    );
  }

  static brokerUnavailable(
    cause: unknown,
    eventId?: string,
    orderId?: string,
  ): OrderEventPublishError {
    return new OrderEventPublishError(
      'Kafka broker is unavailable or did not acknowledge the event.',
      {
        code: 'KAFKA_UNAVAILABLE',
        cause,
        eventId,
        orderId,
        retriable: true,
      },
    );
  }

  static ackTimeout(
    eventId: string,
    timeoutMs?: number,
  ): OrderEventPublishError {
    return new OrderEventPublishError(
      'Timed out while waiting for the Kafka broker acknowledgement.',
      {
        code: 'ACK_TIMEOUT',
        eventId,
        retriable: true,
        context: timeoutMs === undefined ? undefined : { timeoutMs },
      },
    );
  }

  static serialization(
    eventId: string,
    cause: unknown,
  ): OrderEventPublishError {
    return new OrderEventPublishError(
      'The order event could not be serialized as a Kafka message.',
      {
        code: 'SERIALIZATION_FAILED',
        eventId,
        cause,
        retriable: false,
      },
    );
  }

  static fromUnknown(
    value: unknown,
    fallbackCode: OrderEventPublishErrorCode = 'UNKNOWN',
  ): OrderEventPublishError {
    if (value instanceof OrderEventPublishError) {
      return value;
    }
    if (value instanceof Error) {
      return new OrderEventPublishError(value.message, {
        code: fallbackCode,
        cause: value,
      });
    }
    if (typeof value === 'string') {
      return new OrderEventPublishError(value, { code: fallbackCode });
    }
    return new OrderEventPublishError(
      'An unexpected error occurred while publishing the order event.',
      { code: fallbackCode, cause: value },
    );
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      eventId: this.eventId,
      orderId: this.orderId,
      topic: this.topic,
      partition: this.partition,
      offset: this.offset,
      retriable: this.retriable,
      context: this.context,
    };
  }
}

export function isOrderEventPublishError(
  value: unknown,
): value is OrderEventPublishError {
  return value instanceof OrderEventPublishError;
}

export function toOrderEventPublishError(
  value: unknown,
  fallbackCode: OrderEventPublishErrorCode = 'UNKNOWN',
): OrderEventPublishError {
  return OrderEventPublishError.fromUnknown(value, fallbackCode);
}

export function isRetriableOrderEventPublishErrorCode(
  code: OrderEventPublishErrorCode,
): boolean {
  return (
    code === 'KAFKA_NOT_CONNECTED' ||
    code === 'KAFKA_UNAVAILABLE' ||
    code === 'ACK_TIMEOUT' ||
    code === 'PUBLISH_FAILED'
  );
}

function isKnownErrorCode(value: string): value is KnownOrderEventPublishErrorCode {
  return KNOWN_ERROR_CODES.has(value);
}

function normalizeDetails(value: unknown): OrderEventPublishErrorDetails {
  if (value === undefined) {
    return {};
  }
  if (value instanceof Error) {
    return { cause: value };
  }
  if (isRecord(value)) {
    const detailKeys = [
      'code',
      'cause',
      'eventId',
      'orderId',
      'topic',
      'partition',
      'offset',
      'retriable',
      'context',
    ];
    if (detailKeys.some((key) => key in value)) {
      return value as OrderEventPublishErrorDetails;
    }
    if (Object.keys(value).length === 0) {
      return {};
    }
  }
  return { cause: value };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}