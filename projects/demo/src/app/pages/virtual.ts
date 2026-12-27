import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { VdButton } from '@vadem/ui/button';
import { VdCheckbox } from '@vadem/ui/checkbox';
import { VdField } from '@vadem/ui/field';
import { VdInput } from '@vadem/ui/input';
import { VdScrollArea } from '@vadem/ui/scroll-area';
import { VD_TABLE, VdDataTable, VdSort, vdSortRows } from '@vadem/ui/table';
import { VdVirtual, VdVirtualRow } from '@vadem/ui/virtual';

@Component({
  selector: 'demo-virtual',
  imports: [
    VdButton,
    VdCheckbox,
    VdField,
    VdInput,
    VdScrollArea,
    VD_TABLE,
    VdDataTable,
    VdVirtual,
    VdVirtualRow,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    form {
      display: flex;
      align-items: end;
      flex-wrap: wrap;
      gap: var(--vd-space-3);
    }
    vd-field {
      min-inline-size: 0;
      flex: 1 1 10rem;
    }
    .records {
      block-size: 23rem;
      border: var(--vd-border-width) solid var(--vd-color-border);
      border-radius: var(--vd-radius-md);
    }
    table {
      white-space: nowrap;
      --vd-table-cell-padding-block: calc(var(--vd-space-3) * var(--vd-density));
    }
    tr[aria-hidden] td {
      padding: 0;
      border: 0;
    }
    .list {
      block-size: 14rem;
    }
    ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }
    li:not([aria-hidden]) {
      padding: var(--vd-space-3) var(--vd-space-4);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `,
  template: `
    <header class="demo-page-head" lang="uk">
      <p class="vd-eyebrow">Компоненти / Virtual</p>
      <h1>Віртуальна прокрутка</h1>
      <p>
        У наборі 10 000 відправлень. Браузер показує лише видимі рядки та кілька сусідніх. Щоб
        знайти відправлення в усьому наборі, скористайтеся пошуком за номером.
      </p>
    </header>
    <section lang="uk" class="demo-section" vdDataTable #data="vdDataTable" [rowIds]="ids()">
      <div class="demo-section__head"><h2 id="shipments">Відправлення</h2></div>
      <form (submit)="$event.preventDefault(); v.scrollToIndex(position.valueAsNumber - 1)">
        <vd-field label="Пошук за номером"
          ><input vdInput type="search" #search (input)="query.set(search.value.trim())"
        /></vd-field>
        <vd-field label="Номер рядка"
          ><input
            vdInput
            type="number"
            #position
            required
            min="1"
            [max]="rows().length"
            value="5000"
            [disabled]="!rows().length"
        /></vd-field>
        <button vdButton type="submit" [disabled]="!rows().length">Перейти</button>
      </form>
      <p class="demo-token" role="status">
        Знайдено {{ rows().length }} · Вибрано {{ data.selected().size }}
      </p>
      <div
        class="records"
        vdTableScroll
        aria-labelledby="shipments"
        [vdVirtual]="rows().length"
        [vdVirtualRowHeight]="46"
        #v="vdVirtual"
      >
        <table
          vdTable
          stickyHeader
          [(sort)]="sort"
          [attr.aria-rowcount]="rows().length + 1"
          aria-labelledby="shipments"
        >
          <thead>
            <tr aria-rowindex="1">
              <th scope="col">
                <input
                  vdCheckbox
                  type="checkbox"
                  #all
                  aria-label="Вибрати всі знайдені відправлення"
                  [disabled]="!rows().length"
                  [checked]="data.allSelected()"
                  [indeterminate]="data.someSelected()"
                  (change)="data.selectAll(all.checked)"
                />
              </th>
              <th scope="col" vdSortHeader="id">Номер</th>
              <th scope="col" vdSortHeader="city">Місто</th>
              <th scope="col" vdSortHeader="weight" data-numeric>Вага, г</th>
            </tr>
          </thead>
          <tbody>
            <tr aria-hidden="true">
              <td colspan="4" [style.height.px]="v.before()"></td>
            </tr>
            @for (row of rows().slice(v.start(), v.end()); track row.id) {
              <tr
                vdRow
                [vdVirtualRow]="v.start() + $index"
                [selected]="data.selected().has(row.id)"
              >
                <td>
                  <input
                    vdCheckbox
                    type="checkbox"
                    #check
                    [attr.aria-label]="'Вибрати відправлення ' + row.id"
                    [checked]="data.selected().has(row.id)"
                    (change)="data.setSelected(row.id, check.checked)"
                  />
                </td>
                <th scope="row">{{ row.id }}</th>
                <td>{{ row.city }}</td>
                <td data-numeric>{{ row.weight }}</td>
              </tr>
            } @empty {
              <tr>
                <td vdTableEmpty colspan="4">Відправлень не знайдено. Перевірте номер.</td>
              </tr>
            }
            <tr aria-hidden="true">
              <td colspan="4" [style.height.px]="v.after()"></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <section class="demo-section" lang="uk" aria-labelledby="list">
      <div class="demo-section__head"><h2 id="list">Список маршрутів</h2></div>
      <div
        class="list"
        vdScrollArea
        label="Маршрути"
        [vdVirtual]="items.length"
        [vdVirtualRowHeight]="48"
        #list="vdVirtual"
      >
        <ul>
          <li aria-hidden="true" [style.height.px]="list.before()"></li>
          @for (row of items.slice(list.start(), list.end()); track row.id) {
            <li
              [vdVirtualRow]="list.start() + $index"
              [attr.aria-posinset]="row.id"
              [attr.aria-setsize]="items.length"
            >
              № {{ row.id }} · Київ — {{ row.city }}
            </li>
          }
          <li aria-hidden="true" [style.height.px]="list.after()"></li>
        </ul>
      </div>
    </section>
  `,
})
export default class VirtualPage {
  readonly items = Array.from({ length: 10000 }, (_, i) => ({
    id: i + 1,
    city: ['Львів', 'Івано-Франківськ', 'Чернівці', 'Дніпро', 'Одеса'][i % 5],
    weight: 100 + ((i * 379) % 24000),
  }));
  readonly query = signal('');
  readonly sort = signal<VdSort | null>(null);
  readonly rows = computed(() => {
    const query = this.query();
    const matches = query ? this.items.filter((row) => String(row.id).includes(query)) : this.items;
    return vdSortRows(matches, this.sort(), { locale: 'uk' });
  });
  readonly ids = computed(() => this.rows().map((row) => row.id));
}
