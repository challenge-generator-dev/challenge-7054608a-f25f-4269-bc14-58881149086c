import { OrderEventPublisher } from '../application/order-event-publisher';
import {
  KafkaOrderEventProducer,
  type KafkaProducerClient,
  type KafkaProducerRecord,
} from '../infrastructure/kafka/kafka-order-event-producer';
import { OrderEvent } from '../domain/models/order-event.model';
import { OrderEventPublishError } from '../domain/models/order-event-publish-error.model';
import { PublishOrderEventCommand } from '../domain/models/publish-order-event-command.model';
import type { OrderEventTransportPort } from '../domain/ports/order-event-transport.port';

const OCCURRED_AT = '2026-05-20T15:30:00.000Z';

function validCommand(): PublishOrderEventCommand {
  return new PublishOrderEventCommand({
    eventId: 'evt-100',
    orderId: 'order-42',
    status: 'CONFIRMED',
    customerName: 'Ada Lovelace',
    version: 2,
    occurredAt: OCCURRED_AT,
  });
}

function validEvent(): OrderEvent {
  return new OrderEvent({
    eventId: 'evt-100',
    orderId: 'order-42',
    status: 'CONFIRMED',
    customerName: 'Ada Lovelace',
    version: 2,
    occurredAt: OCCURRED_AT,
  });
}

function transportDouble(
  publish: (event: OrderEvent) => Promise<void>,
): OrderEventTransportPort {
  return { publish } as unknown as OrderEventTransportPort;
}

function producerClient(
  send: (record: KafkaProducerRecord) => Promise<unknown>,
  connected = true,
): KafkaProducerClient {
  return {
    isConnected: () => connected,
    send,
  };
}

describe('OrderEventPublisher', () => {
  it('Publica un evento válido con la clave de la orden', async () => {
    const publish = jest.fn(async (_event: OrderEvent) => undefined);
    const publisher = new OrderEventPublisher(transportDouble(publish));
    const command = validCommand();

    await publisher.publish(command);

    expect(publish).toHaveBeenCalledTimes(1);
    const event = publish.mock.calls[0][0];
    expect(event).toBeInstanceOf(OrderEvent);
    expect(event).toEqual(
      expect.objectContaining({
        eventId: 'evt-100',
        orderId: 'order-42',
        status: 'CONFIRMED',
        customerName: 'Ada Lovelace',
        version: 2,
        occurredAt: OCCURRED_AT,
      }),
    );
    expect(event.orderId).toBe(command.orderId);
  });

  it('Rechaza un evento sin identificador de orden', async () => {
    const publish = jest.fn(async (_event: OrderEvent) => undefined);
    const publisher = new OrderEventPublisher(transportDouble(publish));
    const command = validCommand();
    command.orderId = '';

    const failure = await publisher.publish(command).then(
      () => null,
      (error: unknown) => error,
    );

    expect(failure).toBeInstanceOf(OrderEventPublishError);
    expect((failure as OrderEventPublishError).code).toBe('VALIDATION_FAILED');
    expect(publish).not.toHaveBeenCalled();
  });

  it('Reporta el fallo del transporte como error de publicación', async () => {
    const transportFailure = new Error('Kafka producer nack');
    const publish = jest.fn(async (_event: OrderEvent): Promise<void> => {
      throw transportFailure;
    });
    const publisher = new OrderEventPublisher(transportDouble(publish));

    const failure = await publisher.publish(validCommand()).then(
      () => null,
      (error: unknown) => error,
    );

    expect(failure).toBeInstanceOf(OrderEventPublishError);
    expect((failure as OrderEventPublishError).cause).toBe(transportFailure);
    expect((failure as OrderEventPublishError).orderId).toBe('order-42');
  });
});

describe('KafkaOrderEventProducer', () => {
  it('Envía el evento y espera la confirmación de Kafka', async () => {
    let acknowledge: (value: unknown) => void = () => undefined;
    const send = jest.fn(
      (_record: KafkaProducerRecord) =>
        new Promise<unknown>((resolve) => {
          acknowledge = resolve;
        }),
    );
    const producer = new KafkaOrderEventProducer(producerClient(send), {
      topic: 'orders.events',
    });
    const event = validEvent();

    let confirmed = false;
    const publication = producer.publish(event).then(() => {
      confirmed = true;
    });

    expect(send).toHaveBeenCalledTimes(1);
    const record = send.mock.calls[0][0];
    expect(record.topic).toBe('orders.events');
    expect(record.messages).toHaveLength(1);
    expect(record.messages[0].key).toBe('order-42');
    expect(JSON.parse(record.messages[0].value)).toEqual({
      eventId: event.eventId,
      orderId: event.orderId,
      status: event.status,
      customerName: event.customerName,
      version: event.version,
      occurredAt: event.occurredAt,
    });

    await Promise.resolve();
    expect(confirmed).toBe(false);

    acknowledge([]);
    await publication;
    expect(confirmed).toBe(true);
  });

  it('Propaga un nack del broker sin reportar éxito', async () => {
    const nack = new Error('Broker did not acknowledge the record');
    const send = jest.fn(async (_record: KafkaProducerRecord): Promise<unknown> => {
      throw nack;
    });
    const producer = new KafkaOrderEventProducer(
      producerClient(send),
      'orders.events',
    );

    const failure = await producer.publish(validEvent()).then(
      () => null,
      (error: unknown) => error,
    );

    expect(failure).toBe(nack);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('Propaga un timeout del broker sin reportar éxito', async () => {
    const timeout = new Error('Request timed out');
    timeout.name = 'KafkaJSRequestTimeoutError';
    const send = jest.fn(async (_record: KafkaProducerRecord): Promise<unknown> => {
      throw timeout;
    });
    const producer = new KafkaOrderEventProducer(
      producerClient(send),
      'orders.events',
    );

    const failure = await producer.publish(validEvent()).then(
      () => null,
      (error: unknown) => error,
    );

    expect(failure).toBe(timeout);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('Falla sin enviar si el productor está desconectado', async () => {
    const send = jest.fn(async (_record: KafkaProducerRecord): Promise<unknown> => undefined);
    const producer = new KafkaOrderEventProducer(
      producerClient(send, false),
      'orders.events',
    );

    const failure = await producer.publish(validEvent()).then(
      () => null,
      (error: unknown) => error,
    );

    expect(failure).toBeInstanceOf(OrderEventPublishError);
    expect((failure as OrderEventPublishError).code).toBe('KAFKA_NOT_CONNECTED');
    expect(send).not.toHaveBeenCalled();
  });
});