import { ChangeDetectionStrategy, Component, LOCALE_ID, computed, signal } from '@angular/core';
import {
  VdFilterBuilder,
  vdFilterMatches,
  type VdFilterField,
  type VdFilterGroup,
} from '@vadem/ui/filter-builder';
import { vdLocaleProvider, vdLocaleUk } from '@vadem/ui/locale';
import { VdTable, VdTableScroll } from '@vadem/ui/table';

const cities = ['Київ', 'Львів', 'Дніпро', 'Одеса', 'Вінниця'];
const states = ['Нове', 'У дорозі', 'Доставлено'];
const orders = Array.from({ length: 30 }, (_, i) => ({
  id: 1041 + i,
  city: cities[i % cities.length],
  amount: 320 + ((i * 347) % 3000),
  date: '2026-12-' + String(i + 1).padStart(2, '0'),
  at: Date.UTC(2026, 11, i + 1),
  paid: i % 4 !== 0,
  status: states[i % states.length],
}));

@Component({
  selector: 'demo-filter-builder',
  imports: [VdFilterBuilder, VdTable, VdTableScroll],
  providers: [vdLocaleProvider(vdLocaleUk), { provide: LOCALE_ID, useValue: 'uk' }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="demo-page-head">
      <p class="vd-eyebrow">Компоненти / Форми</p>
      <h1>Filter builder</h1>
      <p>Знайдіть замовлення за містом, сумою та датою або поєднайте кілька умов пошуку.</p>
    </header>
    <section class="demo-section" lang="uk" aria-labelledby="orders">
      <div class="demo-section__head">
        <p class="vd-eyebrow">Продажі</p>
        <h2 id="orders">Замовлення</h2>
      </div>
      <vd-filter-builder [fields]="fields" [(value)]="filter" label="Фільтри замовлень" />
      <div class="demo-section__head">
        <p>Знайдено {{ results().length }} із {{ total }}</p>
        <div vdTableScroll aria-label="Замовлення">
          <table vdTable size="sm">
            <thead>
              <tr>
                <th scope="col">№</th>
                <th scope="col">Місто</th>
                <th scope="col">Дата</th>
                <th scope="col">Статус</th>
                <th scope="col">Оплачено</th>
                <th scope="col" data-numeric>Сума, ₴</th>
              </tr>
            </thead>
            <tbody>
              @for (order of results(); track order.id) {
                <tr>
                  <th scope="row">{{ order.id }}</th>
                  <td>{{ order.city }}</td>
                  <td>{{ day.format(order.at) }}</td>
                  <td>{{ order.status }}</td>
                  <td>{{ order.paid ? 'Так' : 'Ні' }}</td>
                  <td data-numeric>{{ order.amount }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6">Змініть умови, щоб знайти замовлення.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </section>
    <section class="demo-section" lang="uk" aria-labelledby="saved">
      <div class="demo-section__head">
        <p class="vd-eyebrow">Збережені фільтри</p>
        <h2 id="saved">Умови доставки</h2>
      </div>
      <vd-filter-builder [fields]="fields" [value]="saved" disabled label="Лише перегляд" />
      <vd-filter-builder [fields]="fields" [value]="missing" label="Недоступне поле" />
      <vd-filter-builder [fields]="fields" label="Новий фільтр" />
      <div dir="rtl">
        <vd-filter-builder [fields]="fields" [value]="saved" label="Справа наліво" />
      </div>
    </section>
  `,
})
export default class FilterBuilderPage {
  readonly fields: VdFilterField[] = [
    { id: 'city', type: 'text', label: 'Місто' },
    { id: 'amount', type: 'number', label: 'Сума, ₴' },
    { id: 'date', type: 'date', label: 'Дата замовлення' },
    { id: 'paid', type: 'boolean', label: 'Оплачено' },
    {
      id: 'status',
      type: 'choice',
      label: 'Поточний статус доставки замовлення отримувачу',
      options: states.map((value) => ({ value, label: value })),
    },
  ];
  readonly day = new Intl.DateTimeFormat('uk', { timeZone: 'UTC' });
  readonly total = orders.length;
  readonly filter = signal<VdFilterGroup>({
    id: 'orders',
    match: 'all',
    items: [
      { id: 'sum', field: 'amount', operator: 'greaterOrEqual', value: 1800 },
      {
        id: 'location',
        match: 'any',
        items: [
          { id: 'kyiv', field: 'city', operator: 'equals', value: 'Київ' },
          { id: 'lviv', field: 'city', operator: 'equals', value: 'Львів' },
        ],
      },
    ],
  });
  readonly results = computed(() =>
    orders.filter((order) => vdFilterMatches(this.filter(), order, this.fields)),
  );
  readonly saved: VdFilterGroup = {
    id: 'saved',
    match: 'all',
    items: [
      { id: 'delivery', field: 'status', operator: 'isAnyOf', value: ['У дорозі'] },
      {
        id: 'period',
        field: 'date',
        operator: 'between',
        value: { from: '2026-12-01', to: '2026-12-15' },
      },
      { id: 'payment', field: 'paid', operator: 'isTrue', value: null },
    ],
  };
  readonly missing: VdFilterGroup = {
    id: 'old',
    match: 'all',
    items: [{ id: 'legacy', field: 'warehouseId', operator: 'equals', value: '42' }],
  };
}
