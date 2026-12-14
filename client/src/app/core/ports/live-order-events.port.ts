import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { OrderEvent } from '../models/order-event.model';

export interface LiveOrderEventsPort {
  streamOrderEvents(): Observable<OrderEvent>;
}

export type LiveOrderEvents = LiveOrderEventsPort;
export type LiveOrderEventsGateway = LiveOrderEventsPort;
export type LiveOrderEventStream = Observable<OrderEvent>;

export const LIVE_ORDER_EVENTS_PORT = new InjectionToken<LiveOrderEventsPort>(
  'LIVE_ORDER_EVENTS_PORT',
);

export const LIVE_ORDER_EVENTS = LIVE_ORDER_EVENTS_PORT;
export const LIVE_ORDER_EVENTS_TOKEN = LIVE_ORDER_EVENTS_PORT;
export const LIVE_ORDER_EVENTS_GATEWAY = LIVE_ORDER_EVENTS_PORT;