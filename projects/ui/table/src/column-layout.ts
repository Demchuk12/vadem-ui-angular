import { afterRenderEffect, ElementRef, inject } from '@angular/core';
import { VdDataTable } from './data-table';
import { columnWidth, pinOffsets } from './core/columns';

export function setupColumns() {
  const data = inject(VdDataTable, { optional: true });
  if (!data) return;
  const table = inject<ElementRef<HTMLTableElement>>(ElementRef).nativeElement;
  afterRenderEffect((cleanup) => {
    const columns = data.orderedColumns(),
      leading = data.columnOffset(),
      widths = data.columnWidths();
    const fixed =
      columns.some((c) => c.width != null || c.minWidth != null || widths.has(c.key)) ||
      !!table.tHead?.querySelector('vd-column-resize');
    const pinned = columns.some((c) => c.pinned);
    if (!fixed && !pinned) return;
    const viewport = table.closest('.vd-table-scroll') ?? table.parentElement;
    const head = table.tHead?.rows[0];
    if (!head || !viewport) return;
    const headers = Array.from(head.cells).filter((c) => !c.hidden);
    if (fixed) {
      const sizes = Array<number>(leading)
        .fill(56)
        .concat(columns.map((c) => columnWidth(c, widths)));
      table.style.setProperty('--vd-table-width', sizes.reduce((sum, n) => sum + n, 0) + 'px');
      headers
        .slice(0, -1)
        .forEach((cell, i) => cell.style.setProperty('--vd-column-width', sizes[i] + 'px'));
      table.setAttribute('data-widths', '');
    }
    function clear(cell: HTMLTableCellElement) {
      cell.removeAttribute('data-pin');
      cell.style.removeProperty('--vd-pin');
    }
    function refresh() {
      const pins = pinOffsets(
        columns,
        leading,
        headers.map((c) => c.getBoundingClientRect().width),
        viewport!.clientWidth,
      );
      for (const row of Array.from(table.rows)) {
        const cells = Array.from(row.cells).filter((c) => !c.hidden);
        cells.forEach((cell, i) => {
          const pin = cells.length === headers.length ? pins.get(i) : undefined;
          if (pin) {
            cell.setAttribute('data-pin', pin.side);
            cell.style.setProperty('--vd-pin', pin.offset + 'px');
          } else if (cell.hasAttribute('data-pin')) clear(cell);
        });
      }
    }
    const resize = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(refresh);
    const rows = new MutationObserver(refresh);
    if (pinned) {
      refresh();
      resize?.observe(viewport);
      headers.forEach((cell) => resize?.observe(cell));
      rows.observe(table, { childList: true, subtree: true });
    }
    cleanup(() => {
      resize?.disconnect();
      rows.disconnect();
      if (pinned)
        for (const row of Array.from(table.rows))
          for (const cell of Array.from(row.cells)) if (cell.hasAttribute('data-pin')) clear(cell);
      if (fixed) {
        table.removeAttribute('data-widths');
        table.style.removeProperty('--vd-table-width');
        headers.forEach((cell) => cell.style.removeProperty('--vd-column-width'));
      }
    });
  });
}
