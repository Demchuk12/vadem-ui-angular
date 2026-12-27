import type { VdTableColumnDefinition as Column } from './data-table';

export function orderColumns(columns: readonly Column[], order: readonly string[]) {
  const remaining = new Map(columns.map((c) => [c.key, c]));
  const sorted: Column[] = [];
  for (const key of order) {
    const column = remaining.get(key);
    if (column) {
      sorted.push(column);
      remaining.delete(key);
    }
  }
  sorted.push(...remaining.values());
  const rank = (c: Column) => (c.pinned === 'start' ? -1 : c.pinned === 'end' ? 1 : 0);
  return sorted.sort((a, b) => rank(a) - rank(b));
}

export function moveColumns(
  columns: readonly Column[],
  visible: readonly Column[],
  key: string,
  delta: number,
) {
  const from = visible.findIndex((c) => c.key === key);
  const target = visible[from + delta];
  if (from < 0 || !delta || !target || target.pinned !== visible[from].pinned) return null;
  const keys = columns.map((c) => c.key);
  const to = keys.indexOf(target.key);
  keys.splice(keys.indexOf(key), 1);
  keys.splice(to, 0, key);
  return keys;
}

export function minimum(column: Column) {
  return Number.isFinite(column.minWidth) ? Math.max(0, column.minWidth!) : 64;
}

export function columnWidth(column: Column, widths: ReadonlyMap<string, number>) {
  const width = widths.get(column.key);
  return Math.max(
    minimum(column),
    Number.isFinite(width) ? width! : Number.isFinite(column.width) ? column.width! : 0,
  );
}

export function pinOffsets(
  columns: readonly Column[],
  leading: number,
  widths: readonly number[],
  viewport: number,
) {
  const pins = new Map<number, { side: 'start' | 'end'; offset: number }>();
  if (!columns.some((c) => c.pinned)) return pins;
  let total = 0;
  for (const side of ['start', 'end'] as const) {
    let offset = 0;
    for (let i = 0; i < widths.length; i++) {
      const index = side === 'start' ? i : widths.length - 1 - i;
      if ((index < leading ? 'start' : columns[index - leading]?.pinned) !== side) continue;
      pins.set(index, { side, offset });
      offset += widths[index];
    }
    total += offset;
  }
  if (total > viewport / 2) pins.clear();
  return pins;
}
