import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { VdButton } from '@vadem/ui/button';
import { VdCard } from '@vadem/ui/card';
import { VdCheckbox } from '@vadem/ui/checkbox';
import { VdChoice } from '@vadem/ui/field';
import { vdLocaleProvider, vdLocaleUk } from '@vadem/ui/locale';
import { VD_POPOVER } from '@vadem/ui/popover';
import { VdReorderList, VdReorderListItem } from '@vadem/ui/reorder-list';
import {
  VD_TABLE,
  VdColumnResize,
  VdDataTable,
  VdRowDetail,
  VdRowToggle,
  VdSort,
  VdTableColumn,
  VdTableColumnDefinition,
  vdSortRows,
} from '@vadem/ui/table';
import { VdVirtual, VdVirtualRow } from '@vadem/ui/virtual';

@Component({
  selector: 'demo-table-columns',
  providers: [vdLocaleProvider(vdLocaleUk)],
  imports: [
    VdButton,
    VdCard,
    VdCheckbox,
    VdChoice,
    VD_POPOVER,
    VdReorderList,
    VD_TABLE,
    VdColumnResize,
    VdDataTable,
    VdRowDetail,
    VdRowToggle,
    VdTableColumn,
    VdVirtual,
    VdVirtualRow,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .orders {
      block-size: 20rem;
    }
    .orders table {
      white-space: nowrap;
      --vd-table-cell-padding-block: calc(var(--vd-space-3) * var(--vd-density));
    }
    tr[aria-hidden] td {
      padding: 0;
      border: 0;
    }
    .choices {
      display: flex;
      flex-wrap: wrap;
      gap: var(--vd-space-3);
      margin-block: var(--vd-space-4);
    }
    .chooser {
      --vd-popover-width: 30rem;
    }
    .demo-section__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--vd-space-3);
      flex-wrap: wrap;
    }
    .details {
      display: flex;
      align-items: center;
      gap: var(--vd-space-2);
    }
  `,
  template: `
    <header class="demo-page-head" lang="uk">
      <p class="vd-eyebrow">Компоненти / Table columns</p>
      <h1>Колонки та деталі рядків</h1>
      <p>
        Утримуйте Shift і натисніть заголовок, щоб додати рівень сортування. Потягніть за межу
        колонки, щоб змінити ширину. Подвійне натискання відновить її.
      </p>
    </header>
    <section
      class="demo-section"
      lang="uk"
      vdDataTable
      #data="vdDataTable"
      [columns]="columns"
      [columnOffset]="1"
      [rowIds]="ids"
      [columnOrder]="order()"
    >
      <div class="demo-section__head">
        <h2 id="orders">Замовлення</h2>
        <button vdButton size="sm" variant="secondary" [vdPopoverTrigger]="chooser">Колонки</button>
        <div vdPopover #chooser="vdPopover" class="chooser" aria-label="Налаштування колонок">
          <p class="vd-eyebrow">Видимі колонки</p>
          <div class="choices">
            @for (item of items(); track item.id) {
              <label vdChoice
                ><input
                  #check
                  vdCheckbox
                  type="checkbox"
                  [checked]="data.isColumnVisible(item.id)"
                  (change)="data.setColumnVisible(item.id, check.checked)"
                />{{ item.label }}</label
              >
            }
          </div>
          <vd-reorder-list
            label="Порядок незакріплених колонок"
            [items]="items()"
            (itemsChange)="items.set($event)"
          />
        </div>
      </div>
      <div vdCard>
        <div
          class="orders"
          vdTableScroll
          aria-labelledby="orders"
          [vdVirtual]="rows().length"
          [vdVirtualRowHeight]="46"
          #v="vdVirtual"
        >
          <table
            vdTable
            stickyHeader
            multiSort
            [(sorts)]="sorts"
            aria-labelledby="orders"
            [attr.aria-colcount]="data.columnCount()"
            [attr.aria-rowcount]="rows().length + 1"
          >
            <thead>
              <tr aria-rowindex="1">
                <th scope="col">
                  <input
                    #all
                    vdCheckbox
                    type="checkbox"
                    aria-label="Вибрати всі замовлення"
                    [checked]="data.allSelected()"
                    [indeterminate]="data.someSelected()"
                    (change)="data.selectAll(all.checked)"
                  />
                </th>
                @for (column of data.orderedColumns(); track column.key) {
                  <th
                    scope="col"
                    [vdTableColumn]="column.key"
                    [vdSortHeader]="column.key"
                    [attr.data-numeric]="column.key === 'total' ? '' : null"
                  >
                    {{ labels[column.key] }}<vd-column-resize />
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              <tr aria-hidden="true">
                <td
                  [attr.colspan]="data.orderedColumns().length + 1"
                  [style.height.px]="v.before()"
                ></td>
              </tr>
              @for (row of rows().slice(v.start(), v.end()); track row['number']) {
                <tr
                  vdRow
                  [vdVirtualRow]="v.start() + $index"
                  [selected]="data.selected().has(row['number'])"
                >
                  <td>
                    <input
                      vdCheckbox
                      #select
                      type="checkbox"
                      [attr.aria-label]="'Вибрати ' + row['number']"
                      [checked]="data.selected().has(row['number'])"
                      (change)="data.setSelected(row['number'], select.checked)"
                    />
                  </td>
                  @for (column of data.orderedColumns(); track column.key) {
                    <td
                      [vdTableColumn]="column.key"
                      [attr.data-numeric]="column.key === 'total' ? '' : null"
                    >
                      {{ row[column.key] }}{{ column.key === 'total' ? ' ₴' : '' }}
                    </td>
                  }
                </tr>
              }
              <tr aria-hidden="true">
                <td
                  [attr.colspan]="data.orderedColumns().length + 1"
                  [style.height.px]="v.after()"
                ></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
    <section class="demo-section" lang="uk">
      <div class="demo-section__head"><h2 id="delivery">Умови доставки</h2></div>
      <div vdCard>
        <div vdTableScroll aria-labelledby="delivery">
          <table vdTable aria-labelledby="delivery">
            <thead>
              <tr>
                <th scope="col">Спосіб</th>
                <th scope="col">Термін</th>
              </tr>
            </thead>
            <tbody>
              @for (method of delivery; track method.id) {
                <tr>
                  <th scope="row">
                    <div class="details">
                      <button
                        [vdRowToggle]="method.id"
                        [(expanded)]="method.open"
                        [attr.aria-label]="'Деталі: ' + method.name"
                      ></button
                      >{{ method.name }}
                    </div>
                  </th>
                  <td>{{ method.time }}</td>
                </tr>
                @if (method.open()) {
                  <tr vdRowDetail [id]="method.id">
                    <td colspan="2">{{ method.description }}</td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `,
})
export default class TableColumns {
  readonly labels: Record<string, string> = {
    number: 'Номер',
    city: 'Місто',
    customer: 'Замовник',
    warehouse: 'Відділення',
    manager: 'Менеджер',
    status: 'Статус',
    total: 'Сума',
  };
  readonly columns: readonly VdTableColumnDefinition[] = [
    { key: 'number', width: 128, minWidth: 104, pinned: 'start', required: true },
    { key: 'city', width: 184 },
    { key: 'customer', width: 244 },
    { key: 'warehouse', width: 188 },
    { key: 'manager', width: 200 },
    { key: 'status', width: 184 },
    { key: 'total', width: 128, minWidth: 100, pinned: 'end', required: true },
  ];
  readonly items = signal<readonly VdReorderListItem[]>(
    this.columns.filter((c) => !c.pinned).map(({ key }) => ({ id: key, label: this.labels[key] })),
  );
  readonly order = computed(() => this.items().map((item) => item.id));
  readonly sorts = signal<readonly VdSort[]>([
    { key: 'city', direction: 'ascending' },
    { key: 'total', direction: 'descending' },
  ]);
  private readonly orders: Record<string, string | number>[] = Array.from(
    { length: 250 },
    (_, i) => ({
      number: 'ЗМ-' + (4200 + i),
      city: ['Київ', 'Чернівці', 'Івано-Франківськ', 'Львів'][i % 4],
      customer: [
        'Книгарня «Сяйво»',
        'Студія кераміки «Глина»',
        'Майстерня «Коло»',
        'Кав’ярня «Зерно»',
        'Друкарня «Літери»',
      ][i % 5],
      warehouse: 'Відділення №' + ((i % 27) + 1),
      manager: ['Олена Лисенко', 'Тарас Бондар', 'Софія Коваль'][i % 3],
      status: ['Оплачено', 'У дорозі', 'Зібрано', 'Доставлено', 'Очікує оплати'][i % 5],
      total: 350 + ((i * 727) % 9000),
    }),
  );
  readonly ids = this.orders.map((row) => row['number']);
  readonly rows = computed(() => vdSortRows(this.orders, this.sorts(), { locale: 'uk' }));
  readonly delivery = [
    {
      id: 'pickup',
      name: 'Самовивіз',
      time: 'Сьогодні',
      description: 'Заберіть замовлення після підтвердження. Склад працює до 19:00.',
      open: signal(false),
    },
    {
      id: 'courier',
      name: 'Кур’єр',
      time: 'Завтра',
      description: 'Кур’єр зателефонує за годину до приїзду, щоб уточнити адресу.',
      open: signal(false),
    },
  ];
}
