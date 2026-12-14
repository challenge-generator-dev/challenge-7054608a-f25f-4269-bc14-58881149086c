import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { OrderEvent } from '../models/order-event.model';
import { LiveOrderEventsPort } from '../ports/live-order-events.port';
import { SseOrderEventStream } from './sse-order-event-stream';

// Adaptador de salida que implementa el puerto de eventos en vivo.
// No abre conexiones ni parsea payloads: el stream SSE ya entrega OrderEvent
// validados, así que este adaptador solo delega la operación del puerto
// (streamOrderEvents) en la operación equivalente del stream técnico.
@Injectable({ providedIn: 'root' })
export class LiveOrderEventsAdapter implements LiveOrderEventsPort {
  constructor(private readonly sseOrderEventStream: SseOrderEventStream) {}

  streamOrderEvents(): Observable<OrderEvent> {
    return this.sseOrderEventStream.streamOrderEvents();
  }
}