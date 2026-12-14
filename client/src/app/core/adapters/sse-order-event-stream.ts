import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  SseEndpointConfig,
  sseEndpointConfig,
} from '../config/sse-endpoint.config';
import {
  OrderEvent,
  parseOrderEventPayload,
} from '../models/order-event.model';
import { LiveOrderEvents } from '../ports/live-order-events.port';
import { EventSourceFactory } from './event-source-factory';

@Injectable({ providedIn: 'root' })
export class SseOrderEventStream implements LiveOrderEvents {
  private readonly endpointConfig: SseEndpointConfig = sseEndpointConfig;

  constructor(private readonly eventSourceFactory: EventSourceFactory) {}

  events(): Observable<OrderEvent> {
    return new Observable<OrderEvent>((subscriber) => {
      let eventSource: EventSource;

      try {
        eventSource = this.eventSourceFactory.createFromConfig(this.endpointConfig);
      } catch (cause) {
        subscriber.error(this.createConnectionError(cause));
        return;
      }

      let active = true;

      const close = (): void => {
        if (!active) {
          return;
        }

        active = false;
        eventSource.onmessage = null;
        eventSource.onerror = null;
        eventSource.close();
      };

      const fail = (error: Error): void => {
        if (!active) {
          return;
        }

        close();
        subscriber.error(error);
      };

      eventSource.onmessage = (message: MessageEvent): void => {
        if (!active) {
          return;
        }

        const orderEvent =
          typeof message.data === 'string'
            ? parseOrderEventPayload(message.data)
            : null;

        if (orderEvent === null) {
          fail(this.createContractError());
          return;
        }

        subscriber.next(orderEvent);
      };

      eventSource.onerror = (): void => {
        fail(this.createConnectionError());
      };

      return close;
    });
  }

  private createContractError(): Error {
    const error = new Error(
      'El mensaje SSE no cumple el contrato OrderEvent y fue descartado.',
    );
    error.name = 'SseOrderEventContractError';
    return error;
  }

  private createConnectionError(cause?: unknown): Error {
    const error = new Error(
      'No se pudo mantener la conexión con el flujo de eventos de órdenes.',
    );
    error.name = 'SseConnectionError';

    if (cause !== undefined) {
      Object.defineProperty(error, 'cause', {
        configurable: true,
        enumerable: false,
        value: cause,
        writable: false,
      });
    }

    return error;
  }
}