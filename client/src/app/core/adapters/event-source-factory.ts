import { Injectable, InjectionToken } from '@angular/core';
import { SseEndpointConfig } from '../config/sse-endpoint.config';

@Injectable({ providedIn: 'root' })
export class EventSourceFactory {
  create(url: string, options: EventSourceInit = {}): EventSource {
    const eventSourceConstructor = globalThis.EventSource;

    if (typeof eventSourceConstructor !== 'function') {
      throw new Error('EventSource is not available in this browser environment.');
    }

    return new eventSourceConstructor(url, options);
  }

  createEventSource(url: string, options: EventSourceInit = {}): EventSource {
    return this.create(url, options);
  }

  createFromConfig(config: SseEndpointConfig): EventSource {
    return this.create(config.url, {
      withCredentials: config.withCredentials,
    });
  }
}

export const EVENT_SOURCE_FACTORY = new InjectionToken<EventSourceFactory>(
  'EVENT_SOURCE_FACTORY',
  {
    providedIn: 'root',
    factory: () => new EventSourceFactory(),
  },
);

export const EVENT_SOURCE_FACTORY_TOKEN = EVENT_SOURCE_FACTORY;