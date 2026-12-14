import { ApiServer } from '../application/api-server';
import { KafkaConnectionManager } from '../infrastructure/kafka/kafka-connection-manager';
import type { KafkaClientFactory } from '../infrastructure/kafka/kafka-client-factory';
import { KafkaRuntimeConfig } from '../domain/models/kafka-runtime-config.model';
import { isServerReady } from '../domain/models/server-runtime-state.model';
import type { HttpListenerPort } from '../domain/ports/http-listener.port';
import type { KafkaLifecyclePort } from '../domain/ports/kafka-lifecycle.port';

interface FakeKafkaClient {
  connect: jest.Mock<Promise<void>, []>;
  disconnect: jest.Mock<Promise<void>, []>;
}

interface FakeKafkaFactory {
  createProducer: jest.Mock<FakeKafkaClient, [KafkaRuntimeConfig?]>;
  createConsumer: jest.Mock<FakeKafkaClient, [KafkaRuntimeConfig?]>;
}

interface LifecycleDouble {
  connect: jest.Mock<Promise<void>, []>;
  disconnect: jest.Mock<Promise<void>, []>;
}

interface ListenerDouble {
  listen: jest.Mock<Promise<void>, []>;
  close: jest.Mock<Promise<void>, []>;
}

function buildValidConfig(): KafkaRuntimeConfig {
  return new KafkaRuntimeConfig({
    clientId: 'orders-api-test',
    brokers: ['kafka:9092'],
    groupId: 'orders-api-test-group',
    topic: 'orders.events',
  });
}

function buildFakeClient(connectError?: Error): FakeKafkaClient {
  return {
    connect: jest.fn<Promise<void>, []>(async () => {
      if (connectError) {
        throw connectError;
      }
    }),
    disconnect: jest.fn<Promise<void>, []>(async () => undefined),
  };
}

function buildFactory(
  producer: FakeKafkaClient,
  consumer: FakeKafkaClient,
): FakeKafkaFactory {
  return {
    createProducer: jest.fn((_config?: KafkaRuntimeConfig) => producer),
    createConsumer: jest.fn((_config?: KafkaRuntimeConfig) => consumer),
  };
}

function buildManager(
  config: KafkaRuntimeConfig,
  factory: FakeKafkaFactory,
): KafkaConnectionManager {
  return new KafkaConnectionManager(
    config,
    factory as unknown as KafkaClientFactory,
  );
}

function buildServerHarness(options: { kafkaError?: Error } = {}): {
  server: ApiServer;
  lifecycle: LifecycleDouble;
  listener: ListenerDouble;
  calls: string[];
} {
  const calls: string[] = [];
  const lifecycle: LifecycleDouble = {
    connect: jest.fn<Promise<void>, []>(async () => {
      calls.push('kafka-connect');
      if (options.kafkaError) {
        throw options.kafkaError;
      }
    }),
    disconnect: jest.fn<Promise<void>, []>(async () => {
      calls.push('kafka-disconnect');
    }),
  };
  const listener: ListenerDouble = {
    listen: jest.fn<Promise<void>, []>(async () => {
      calls.push('http-listen');
    }),
    close: jest.fn<Promise<void>, []>(async () => {
      calls.push('http-close');
    }),
  };
  const server = new ApiServer(
    lifecycle as unknown as KafkaLifecyclePort,
    listener as unknown as HttpListenerPort,
  );

  return { server, lifecycle, listener, calls };
}

describe('KafkaConnectionManager', () => {
  it('Conecta productor y consumidor con configuración válida', async () => {
    const config = buildValidConfig();
    const producer = buildFakeClient();
    const consumer = buildFakeClient();
    const factory = buildFactory(producer, consumer);
    const manager = buildManager(config, factory);

    await manager.connect();

    expect(factory.createProducer).toHaveBeenCalledTimes(1);
    expect(factory.createConsumer).toHaveBeenCalledTimes(1);
    expect(factory.createProducer.mock.calls[0][0]).toBe(config);
    expect(producer.connect).toHaveBeenCalledTimes(1);
    expect(consumer.connect).toHaveBeenCalledTimes(1);
    expect(manager.getProducer()).toBe(producer);
    expect(manager.getConsumer()).toBe(consumer);
    expect(manager.isAvailable()).toBe(true);
  });

  it('Rechaza una configuración sin brokers', async () => {
    const config = buildValidConfig();
    config.brokers = [];
    const factory = buildFactory(buildFakeClient(), buildFakeClient());
    const manager = buildManager(config, factory);

    await expect(manager.connect()).rejects.toThrow(TypeError);
    await expect(manager.connect()).rejects.toThrow(/broker/i);
    expect(factory.createProducer).not.toHaveBeenCalled();
    expect(factory.createConsumer).not.toHaveBeenCalled();
    expect(manager.isAvailable()).toBe(false);
  });

  it('Revierte una conexión parcial', async () => {
    const config = buildValidConfig();
    const producer = buildFakeClient();
    const consumer = buildFakeClient(new Error('consumer connection refused'));
    const factory = buildFactory(producer, consumer);
    const manager = buildManager(config, factory);

    await expect(manager.connect()).rejects.toThrow(
      'consumer connection refused',
    );

    expect(producer.connect).toHaveBeenCalledTimes(1);
    expect(producer.disconnect).toHaveBeenCalledTimes(1);
    expect(manager.isAvailable()).toBe(false);
    expect(manager.getProducer()).toBeNull();
    expect(manager.getConsumer()).toBeNull();
  });

  it('No duplica clientes al reconectar', async () => {
    const config = buildValidConfig();
    const producer = buildFakeClient();
    const consumer = buildFakeClient();
    const factory = buildFactory(producer, consumer);
    const manager = buildManager(config, factory);

    await manager.connect();
    await manager.connect();

    expect(factory.createProducer).toHaveBeenCalledTimes(1);
    expect(factory.createConsumer).toHaveBeenCalledTimes(1);
    expect(producer.connect).toHaveBeenCalledTimes(1);
    expect(consumer.connect).toHaveBeenCalledTimes(1);
    expect(manager.isAvailable()).toBe(true);
  });
});

describe('ApiServer', () => {
  it('Abre HTTP solo después de conectar Kafka', async () => {
    const { server, calls } = buildServerHarness();

    await server.start();

    expect(calls).toEqual(['kafka-connect', 'http-listen']);
    expect(server.isReady()).toBe(true);
    expect(isServerReady(server.getState())).toBe(true);
    expect(server.getState().status).toBe('ready');
    expect(server.getState().http?.listening).toBe(true);
    expect(server.getState().kafka?.producerConnected).toBe(true);
    expect(server.getState().kafka?.consumerConnected).toBe(true);
  });

  it('No abre HTTP si Kafka no está disponible', async () => {
    const { server, listener, calls } = buildServerHarness({
      kafkaError: new Error('broker unavailable'),
    });

    await expect(server.start()).rejects.toThrow('broker unavailable');

    expect(listener.listen).not.toHaveBeenCalled();
    expect(calls).toEqual(['kafka-connect']);
    expect(server.isReady()).toBe(false);
    expect(server.isRunning()).toBe(false);
    expect(server.getState().status).not.toBe('ready');
    expect(server.getState().http?.listening).toBe(false);
  });

  it('Detiene HTTP antes de desconectar Kafka', async () => {
    const { server, calls } = buildServerHarness();

    await server.start();
    await server.stop();

    expect(calls).toEqual([
      'kafka-connect',
      'http-listen',
      'http-close',
      'kafka-disconnect',
    ]);
    expect(server.getState().status).toBe('stopped');
    expect(server.getState().http?.listening).toBe(false);
    expect(server.isReady()).toBe(false);
  });

  it('Ignora un segundo arranque mientras el servidor está activo', async () => {
    const { server, lifecycle, listener, calls } = buildServerHarness();

    await server.start();
    await server.start();

    expect(lifecycle.connect).toHaveBeenCalledTimes(1);
    expect(listener.listen).toHaveBeenCalledTimes(1);
    expect(calls).toEqual(['kafka-connect', 'http-listen']);
    expect(server.isReady()).toBe(true);
  });
});