import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { it, expect } from 'vitest';
import {
  VD_TABLE,
  VdDataTable,
  VdTableColumn,
  VdTableColumnDefinition,
  VdColumnResize,
  VdRowToggle,
  VdRowDetail,
  VdSort,
} from './public-api';

@Component({
  imports: [VD_TABLE, VdDataTable, VdTableColumn, VdColumnResize, VdRowToggle, VdRowDetail],
  template: `<table
    vdTable
    vdDataTable
    [columns]="[{ key: 'a', width: 160 }, { key: 'b' }]"
    [(columnWidths)]="widths"
    multiSort
    [(sorts)]="sorts"
    [(sort)]="single"
  >
    <thead>
      <tr>
        <th vdTableColumn="a" vdSortHeader="a">Alpha<vd-column-resize /></th>
        <th vdTableColumn="b" vdSortHeader="b">Beta</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>
          <button vdRowToggle="more" [attr.aria-label]="label()" [(expanded)]="open"></button>
        </td>
        <td>B</td>
      </tr>
      @if (open()) {
        <tr vdRowDetail id="more">
          <td colspan="2">Detail</td>
        </tr>
      }
    </tbody>
  </table>`,
})
class Host {
  readonly label = signal<string | null>(null);
  readonly widths = signal<ReadonlyMap<string, number>>(new Map());
  readonly open = signal(false);
  readonly sorts = signal<readonly VdSort[]>([]);
  readonly single = signal<VdSort | null>({ key: 'b', direction: 'descending' });
}

it('isolates resize, multi-sort and disclosure on a native table', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const host = fixture.componentInstance;
  const root: HTMLElement = fixture.nativeElement;
  const handle = root.querySelector('vd-column-resize')!;
  expect(handle.parentElement?.localName).toBe('th');
  expect(handle.getAttribute('aria-label')).toBe('Resize column Alpha');
  const initial = host.widths();
  handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
  await fixture.whenStable();
  expect(initial.size).toBe(0);
  expect(host.widths().get('a')).toBe(64);
  expect(host.sorts()).toEqual([]);
  expect(root.querySelector('[aria-sort]')).toBeNull();
  const [a, b, toggle] = root.querySelectorAll('button');
  a.click();
  b.dispatchEvent(new MouseEvent('click', { shiftKey: true }));
  await fixture.whenStable();
  expect(root.querySelectorAll('[aria-sort]')).toHaveLength(1);
  expect(b.textContent).toContain('Sort 2 of 2, ascending');
  expect(host.single()).toEqual({ key: 'b', direction: 'descending' });
  expect(toggle.textContent).toContain('Toggle row details');
  host.label.set('More about Alpha');
  toggle.click();
  await fixture.whenStable();
  expect(toggle.getAttribute('aria-label')).toBe('More about Alpha');
  expect(toggle.getAttribute('aria-controls')).toBe(root.querySelector('.vd-table__detail')?.id);
});

@Component({
  imports: [VD_TABLE, VdDataTable, VdTableColumn],
  template: `<div
    vdTableScroll
    vdDataTable
    #data="vdDataTable"
    [columnOffset]="1"
    [columns]="columns()"
  >
    <table vdTable>
      <thead>
        <tr>
          <th>Selection</th>
          @for (column of data.orderedColumns(); track column.key) {
            <th [vdTableColumn]="column.key">{{ column.key }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (id of ids(); track id) {
          <tr>
            <td>{{ id }}</td>
            @for (column of data.orderedColumns(); track column.key) {
              <td [vdTableColumn]="column.key">{{ column.key }}</td>
            }
          </tr>
        }
      </tbody>
    </table>
  </div>`,
})
class LayoutHost {
  readonly columns = signal<readonly VdTableColumnDefinition[]>([
    { key: 'a' },
    { key: 'b' },
    { key: 'c' },
  ]);
  readonly ids = signal([1]);
}

it('keeps auto layout by default and updates pins for replaced rows and visible order', async () => {
  const fixture = TestBed.createComponent(LayoutHost);
  await fixture.whenStable();
  const host = fixture.componentInstance;
  const table: HTMLTableElement = fixture.nativeElement.querySelector('table');
  const data = fixture.debugElement.children[0].injector.get(VdDataTable);
  const head = table.rows[0];
  expect(table.hasAttribute('data-widths')).toBe(false);
  expect(table.querySelector('[data-pin]')).toBeNull();
  Object.defineProperty(table.parentElement, 'clientWidth', { value: 800 });
  for (const cell of Array.from(head.cells))
    cell.getBoundingClientRect = () => new DOMRect(0, 0, 80, 40);
  host.columns.set([{ key: 'a', pinned: 'start', width: 80 }, { key: 'b' }, { key: 'c' }]);
  await fixture.whenStable();
  expect(table.style.getPropertyValue('--vd-table-width')).toBe('264px');
  expect(head.cells[1].style.getPropertyValue('--vd-pin')).toBe('80px');
  data.setColumnVisible('b', false);
  await fixture.whenStable();
  expect(head.cells[2].getAttribute('aria-colindex')).toBe('4');
  host.columns.update(([a, b, c]) => [a, b, { ...c, pinned: 'start' }]);
  await fixture.whenStable();
  expect(head.cells[2].getAttribute('aria-colindex')).toBe('3');
  host.columns.update(([a, b, c]) => [a, b, { ...c, pinned: undefined }]);
  data.setColumnVisible('b', true);
  data.moveColumn('c', -1);
  host.ids.set([2, 3]);
  await fixture.whenStable();
  expect(head.cells[2].textContent).toBe('c');
  expect(head.cells[2].getAttribute('aria-colindex')).toBe('3');
  host.ids.set([4]);
  await fixture.whenStable();
  expect(table.rows[1].cells[0].getAttribute('data-pin')).toBe('start');
  expect(table.rows[1].cells[1].style.getPropertyValue('--vd-pin')).toBe('80px');
  host.columns.set([{ key: 'a' }, { key: 'b' }, { key: 'c' }]);
  await fixture.whenStable();
  expect(table.hasAttribute('data-widths')).toBe(false);
  expect(table.querySelector('[data-pin]')).toBeNull();
});
