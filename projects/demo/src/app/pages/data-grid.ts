import { ChangeDetectionStrategy, Component, LOCALE_ID, signal } from '@angular/core';
import { VdDataGrid, VdGridColumn } from '@vadem/ui/data-grid';
import { vdLocaleProvider, vdLocaleUk } from '@vadem/ui/locale';

const products = [
  'Еспресо',
  'Американо',
  'Капучино',
  'Лате',
  'Фільтр-кава',
  'Флет-вайт',
  'Какао',
  'Матча на вівсяному молоці з ванільним сиропом',
  'Чай з обліпихою',
  'Лимонад',
  'Круасан',
  'Сирник',
];
function prices(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: 1201 + i,
    name: products[i % products.length],
    price: 45 + (i % 12) * 5.5,
    date: '2026-12-' + String(10 + (i % 12)),
    category: i % 12 >= 10 ? 'food' : 'drink',
    available: i % 5 !== 3,
  }));
}

@Component({
  selector: 'demo-data-grid',
  imports: [VdDataGrid],
  providers: [vdLocaleProvider(vdLocaleUk), { provide: LOCALE_ID, useValue: 'uk' }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="demo-page-head">
      <p class="vd-eyebrow">Компоненти / Дані</p>
      <h1>Data grid</h1>
      <p>Оновіть ціни в меню або вставте кілька рядків з електронної таблиці.</p>
    </header>
    <section class="demo-section" lang="uk">
      <div class="demo-section__head">
        <p class="vd-eyebrow">Кав’ярня</p>
        <h2>Ціни на грудень</h2>
        <p>
          Стрілки переміщують курсор. Почніть вводити нове значення або натисніть Enter, щоб
          виправити поточне. Пробіл змінює наявність.
        </p>
      </div>
      <vd-data-grid [columns]="columns" [(rows)]="menu" rowKey="id" label="Ціни на грудень" />
    </section>
    <section class="demo-section" lang="uk">
      <div class="demo-section__head">
        <p class="vd-eyebrow">Усі заклади</p>
        <h2>10 000 позицій</h2>
      </div>
      <vd-data-grid [columns]="columns" [(rows)]="all" rowKey="id" label="Усі заклади" />
    </section>
    <section class="demo-section" lang="uk">
      <div class="demo-section__head">
        <p class="vd-eyebrow">Лише перегляд</p>
        <h2>Опубліковані ціни</h2>
      </div>
      <vd-data-grid
        [columns]="columns"
        [rows]="published"
        rowKey="id"
        label="Опубліковані ціни"
        readonly
      />
    </section>
    <section class="demo-section" lang="uk">
      <div class="demo-section__head">
        <p class="vd-eyebrow">Справа наліво</p>
        <h2>Меню філії</h2>
      </div>
      <vd-data-grid
        dir="rtl"
        [columns]="columns"
        [(rows)]="branch"
        rowKey="id"
        label="Меню філії"
      />
    </section>
  `,
})
export default class DataGridPage {
  protected readonly published = prices(3);
  protected readonly menu = signal<readonly Product[]>(prices(12));
  protected readonly all = signal<readonly Product[]>(prices(10000));
  protected readonly branch = signal<readonly Product[]>(prices(4));
  protected readonly columns: readonly VdGridColumn<Product>[] = [
    { key: 'id', label: 'Код', type: 'number', readonly: true, width: 84 },
    { key: 'name', label: 'Назва', type: 'text', required: true, width: 220 },
    {
      key: 'price',
      label: 'Ціна, ₴',
      type: 'number',
      width: 112,
      required: true,
      validate: (value) => (Number(value) > 0 ? null : 'Ціна має бути більшою за нуль.'),
    },
    { key: 'date', label: 'Діє з', type: 'date', width: 154 },
    {
      key: 'category',
      label: 'Категорія',
      type: 'choice',
      options: [
        { value: 'drink', label: 'Напої' },
        { value: 'food', label: 'Їжа' },
      ],
    },
    { key: 'available', label: 'У продажу', type: 'boolean', width: 110 },
  ];
}
type Product = ReturnType<typeof prices>[number];
