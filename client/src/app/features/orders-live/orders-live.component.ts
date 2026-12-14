import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  computed,
  signal,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { OrderEvent } from '../../core/models/order-event.model';
import {
  OrderRowViewModel,
  upsertOrderRow,
} from '../../core/models/order-row-view-model.model';
import {
  LIVE_ORDER_EVENTS_PORT,
  LiveOrderEventsPort,
} from '../../core/ports/live-order-events.port';

type LiveConnectionState = 'connecting' | 'connected' | 'disconnected';

@Component({
  selector: 'app-orders-live',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="orders-live" aria-labelledby="orders-live-title">
      <header class="orders-live__header">
        <div>
          <p class="orders-live__eyebrow">Seguimiento operativo</p>
          <h2 id="orders-live-title">Órdenes en vivo</h2>
        </div>

        <p
          class="orders-live__connection"
          role="status"
          aria-live="polite"
          [attr.data-state]="connectionState()"
          [attr.aria-busy]="connectionState() === 'connecting'"
        >
          <span class="orders-live__connection-dot" aria-hidden="true"></span>
          {{ connectionLabel() }}
        </p>
      </header>

      @if (errorMessage(); as message) {
        <div class="orders-live__error" role="alert">
          <p>{{ message }}</p>
          <button type="button" (click)="retry()">
            Reintentar conexión
          </button>
        </div>
      }

      @if (rows().length === 0) {
        <p class="orders-live__empty" role="status">
          Todavía no hay órdenes para mostrar. Las nuevas órdenes aparecerán
          automáticamente.
        </p>
      } @else {
        <div class="orders-live__table-wrapper">
          <table class="orders-live__table">
            <caption class="orders-live__caption">
              Estado más reciente de las órdenes recibido por eventos en vivo
            </caption>
            <thead>
              <tr>
                <th scope="col">Orden</th>
                <th scope="col">Cliente</th>
                <th scope="col">Estado</th>
                <th scope="col">Versión</th>
                <th scope="col">Última actualización</th>
              </tr>
            </thead>
            <tbody>
              @for (row of rows(); track row.orderId) {
                <tr [attr.data-order-id]="row.orderId">
                  <th scope="row">{{ row.orderId }}</th>
                  <td>{{ row.customerName }}</td>
                  <td>
                    <span
                      class="orders-live__status"
                      [attr.data-status]="row.status"
                    >
                      {{ row.status }}
                    </span>
                  </td>
                  <td>{{ row.version }}</td>
                  <td>
                    <time [attr.datetime]="row.occurredAt">
                      {{ row.occurredAt }}
                    </time>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
})
export class OrdersLiveComponent implements OnInit, OnDestroy {
  readonly rows = signal<readonly OrderRowViewModel[]>([]);
  readonly connectionState = signal<LiveConnectionState>('connecting');
  readonly errorMessage = signal<string | null>(null);

  readonly connectionLabel = computed(() => {
    switch (this.connectionState()) {
      case 'connecting':
        return 'Conectando con eventos en vivo';
      case 'connected':
        return 'Conectado';
      case 'disconnected':
        return 'Desconectado';
    }
  });

  private activeSubscription: Subscription | null = null;
  private destroyed = false;

  constructor(
    @Inject(LIVE_ORDER_EVENTS_PORT)
    private readonly liveOrderEvents: LiveOrderEventsPort,
  ) {}

  ngOnInit(): void {
    this.destroyed = false;
    this.subscribeToLiveEvents();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.releaseSubscription();
  }

  retry(): void {
    if (this.destroyed) {
      return;
    }

    this.releaseSubscription();
    this.subscribeToLiveEvents();
  }

  private subscribeToLiveEvents(): void {
    this.connectionState.set('connecting');
    this.errorMessage.set(null);

    this.activeSubscription = this.liveOrderEvents
      .streamOrderEvents()
      .subscribe({
        next: (event: OrderEvent) => {
          if (this.destroyed) {
            return;
          }

          this.rows.update((currentRows) => upsertOrderRow(currentRows, event));
          this.connectionState.set('connected');
          this.errorMessage.set(null);
        },
        error: () => {
          if (this.destroyed) {
            return;
          }

          this.connectionState.set('disconnected');
          this.errorMessage.set(
            'Se perdió la conexión con los eventos en vivo. Las órdenes mostradas se conservan y puedes reintentar la suscripción.',
          );
        },
      });
  }

  private releaseSubscription(): void {
    const subscription = this.activeSubscription;
    this.activeSubscription = null;

    if (subscription !== null && !subscription.closed) {
      subscription.unsubscribe();
    }
  }
}