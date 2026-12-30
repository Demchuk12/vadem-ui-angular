# Table

Status: stable · Pattern: native `<table>`; APG sortable table

Tabular data with column headers, optional sorting and row selection. The consumer renders
rows; the library styles the table, owns the sort state and ships a pure sort helper.
Not a grid: cells are not focusable and there is no 2D keyboard navigation (use controls inside
cells instead). For editing and range selection see [Data grid](data-grid.md).

## Anatomy

```html
<div class="vd-table-scroll" role="region" tabindex="0" aria-label="Розгортання">
  <table class="vd-table" data-size="md" data-sticky-header>
    <caption>
      ...
    </caption>
    <!-- optional -->
    <thead>
      <tr>
        <th scope="col"><input type="checkbox" class="vd-checkbox" aria-label="Вибрати всі" /></th>
        <th scope="col" aria-sort="ascending" data-sorted>
          <button type="button" class="vd-table__sort">Проєкт <vd-icon /></button>
        </th>
        <th scope="col" data-numeric>...</th>
      </tr>
    </thead>
    <tbody>
      <tr data-selected>
        ...
      </tr>
      <tr>
        <td class="vd-table__empty" colspan="5">Нічого не знайдено</td>
      </tr>
      <!-- empty -->
    </tbody>
  </table>
</div>
```

## API

| Part                     | Inputs                                                                        | Notes                                                                     |
| ------------------------ | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `table[vdTable]`         | `size: 'sm' \| 'md'` (`md`), `stickyHeader`, `sort: VdSort \| null` (two-way) | `exportAs: 'vdTable'`.                                                    |
| `th[vdSortHeader]="key"` | -                                                                             | Renders a button; click toggles: new column ascending, same column flips. |
| `tr[vdRow]`              | `selected`                                                                    | `data-selected` styling only.                                             |
| `td[vdTableEmpty]`       | -                                                                             | Empty / no-results cell (`colspan` = column count).                       |
| `[vdTableScroll]`        | -                                                                             | Scroll container: `role="region"`, `tabindex="0"`; needs a name.          |

Cell attributes: `data-numeric` on `th`/`td` aligns to the end (tabular numerals are on for the
whole table). Row headers: `<th scope="row">`.

Core (`@vadem/ui/table`): `vdSortRows(rows, sort, { accessor?, locale? })` - stable copy;
numbers/dates by value, text with `Intl.Collator` (numeric, base sensitivity), empty values last
in both directions. `vdNextSort(current, key)`.

## Keyboard

Native: Tab reaches the scroll region (when it can scroll), sort buttons and controls in cells.
Enter/Space on a sort button sorts.

## States

| State                 | Reflected as                                                       |
| --------------------- | ------------------------------------------------------------------ |
| sorted column         | `aria-sort` + `data-sorted` on the `th`; arrow icon in accent      |
| unsorted, hover/focus | visible up-down icon, stronger on hover or keyboard focus          |
| row hover             | `--vd-table-row-hover`                                             |
| selected row          | `data-selected` - accent-subtle background and inline-start marker |
| empty                 | `.vd-table__empty` - centered muted text                           |
| sticky header         | `data-sticky-header` - header cells stick to the scroll container  |

## ARIA contract

- Native table semantics; `scope="col"` on column headers (consumer).
- `aria-sort` only on the currently sorted column (APG); the button is the control, the `th`
  carries the state. The button's name is the column label.
- Selection: a labelled checkbox per row (`aria-label="Вибрати <row name>"`) and a select-all
  checkbox with the mixed state. `aria-selected` is not used (only valid in grids).
- The scroll region needs `aria-label`/`aria-labelledby` (e.g. the caption id).
- The scroll region is a positioned container (`position: relative`), so visually hidden labels in
  clipped columns scroll with the table instead of widening the page.
- Announcing re-sorts is optional; `aria-sort` changes are exposed to AT.

## Row link

Status: experimental.

`tr[vdRowLink]` adds mouse room to a link that already exists in the row: a click anywhere in the row
activates the first `a[href]` inside it. The keyboard and screen readers use the link itself, so the
row gets no role, name or tab stop.

It does nothing when the click was already handled (`defaultPrevented`), used a modifier key or a
non-primary button, landed on another control, its label or its popup, or ended a text selection. Without a link
in the row there is no pointer cursor and no action.

## Component tokens

`--vd-table-font-size`, `--vd-table-cell-padding-block`, `--vd-table-cell-padding-inline`,
`--vd-table-border`, `--vd-table-header-fg`, `--vd-table-header-bg` (also used for sticky headers, subtly tinted
inside cards), `--vd-table-row-hover`, `--vd-table-row-selected`.

A card whose only child is the table (or its scroll container) drops its padding and the
first/last cells take the card padding, so rows run edge to edge.

## Adapter notes

Angular: directives above, `VD_TABLE` bundle. React/Vue: same markup; `vdSortRows` and
`vdNextSort` are framework-agnostic.

## Optional Data table state

`VdDataTable` and `VdTableColumn` are opt-in exports from the same entry point.
See [Data table](data-table.md) for stable-ID selection and column-visibility composition.

The gallery optionally composes [Active filters](active-filters.md) from its search/status state.
Removal affects only the named condition; clear resets both. These actions reset pagination while
preserving selected IDs/column visibility. The application restores search focus if it unmounts
the filter group after removing the final condition. No new Table API or filtering engine.

## Long tables

Use pagination below about 200 rows. For larger equal-height collections, opt into
[Virtual](virtual.md). Browser find, printing and select-all copy only see rendered rows.
Keep one header row, include it in aria-rowcount, and pass the absolute zero-based data
index to vdVirtualRow. The two empty spacer cells must have no padding or borders.

```ts
import { Component, signal } from '@angular/core';
import { VdTable, VdTableScroll } from '@vadem/ui/table';
import { VdVirtual, VdVirtualRow } from '@vadem/ui/virtual';

@Component({
  selector: 'app-orders',
  imports: [VdTable, VdTableScroll, VdVirtual, VdVirtualRow],
  styles: `
    .orders {
      block-size: 24rem;
    }
    table {
      table-layout: fixed;
    }
    td {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    tr[aria-hidden] td {
      padding: 0;
      border: 0;
    }
  `,
  template: `
    <div
      vdTableScroll
      class="orders"
      aria-label="Orders"
      [vdVirtual]="rows().length"
      [vdVirtualRowHeight]="46"
      #v="vdVirtual"
    >
      <table vdTable stickyHeader [attr.aria-rowcount]="rows().length + 1">
        <thead>
          <tr aria-rowindex="1">
            <th scope="col">Order</th>
            <th scope="col">Destination</th>
          </tr>
        </thead>
        <tbody>
          <tr aria-hidden="true">
            <td colspan="2" [style.height.px]="v.before()"></td>
          </tr>
          @for (row of rows().slice(v.start(), v.end()); track row.id) {
            <tr [vdVirtualRow]="v.start() + $index">
              <td>{{ row.id }}</td>
              <td>{{ row.city }}</td>
            </tr>
          }
          <tr aria-hidden="true">
            <td colspan="2" [style.height.px]="v.after()"></td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
})
export class Orders {
  readonly rows = signal(
    Array.from({ length: 10000 }, (_, i) => ({ id: i + 1, city: i % 2 ? 'Kyiv' : 'Lviv' })),
  );
}
```

## Multi-column sorting

Status: experimental.

With `multiSort` (default false), `[(sorts)]` (readonly VdSort[], initially empty)
replaces `sort`. A plain activation toggles the primary key or starts a new ascending
sort. Shift with click, Enter or Space appends an ascending key, reverses it, then
removes it. Only the primary header carries aria-sort. Secondary buttons show a
one-based priority and announce priority and direction in the active locale.
`vdSortRows` accepts the array, compares keys in sequence and preserves input order
on ties. Empty values still sort last per key.

## Expandable rows

Status: experimental.

Import VdRowToggle and VdRowDetail separately. Use
`<button vdRowToggle="details-42" [(expanded)]="open"></button>` in the data row.
In the same tbody follow it with
`@if (open()) { <tr vdRowDetail id="details-42"><td colspan="4">…</td></tr> }`.
Use a unique ID and the visible column count including leading cells. Keep striping
on data rows with `:nth-child(even of :not([vdRowDetail]))`. The native button
supports Enter and Space, retains focus, rotates its chevron and exposes aria-expanded
(default false) and aria-controls while open. Supply a row-specific name or use
the localized default. Details have no data hover. For equal-height Virtual rows
show details in a side panel instead.
