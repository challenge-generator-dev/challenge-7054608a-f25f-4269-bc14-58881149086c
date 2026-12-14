import {
  ApplicationConfig,
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { EventSourceFactory } from './core/adapters/event-source-factory';
import { LiveOrderEventsAdapter } from './core/adapters/live-order-events.adapter';
import { SseOrderEventStream } from './core/adapters/sse-order-event-stream';
import { LIVE_ORDER_EVENTS_PORT } from './core/ports/live-order-events.port';

function provideLiveOrderEvents(): EnvironmentProviders {
  return makeEnvironmentProviders([
    EventSourceFactory,
    SseOrderEventStream,
    {
      provide: LIVE_ORDER_EVENTS_PORT,
      useClass: LiveOrderEventsAdapter,
    },
  ]);
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideRouter([]),
    provideLiveOrderEvents(),
  ],
};