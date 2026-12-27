export type VdSortDirection = 'ascending' | 'descending';

/** Current sort of a table: which column and which way. `null` = source order. */
export interface VdSort {
  key: string;
  direction: VdSortDirection;
}

/** Next state when a column header is activated: a new column starts ascending, the same one flips. */
export function vdNextSort(current: VdSort | null, key: string): VdSort {
  if (current?.key !== key) return { key, direction: 'ascending' };
  return { key, direction: current.direction === 'ascending' ? 'descending' : 'ascending' };
}

export interface VdSortOptions<T> {
  /** Value to compare for a column; defaults to `row[key]`. */
  accessor?: (row: T, key: string) => unknown;
  /** Locale for text comparison (e.g. 'uk'); defaults to the runtime locale. */
  locale?: string;
}

/**
 * Returns a sorted copy (stable). Numbers and dates compare by value, text with `Intl.Collator`
 * (case- and accent-aware, numeric: "file 2" < "file 10"). Empty values (null, undefined, '')
 * always go last, in both directions.
 */
export function vdSortRows<T>(
  rows: readonly T[],
  sort: VdSort | readonly VdSort[] | null,
  options: VdSortOptions<T> = {},
): T[] {
  const keys: readonly VdSort[] = !sort ? [] : 'key' in sort ? [sort] : sort;
  if (!keys.length) return [...rows];
  const read = options.accessor ?? ((row: T, key: string) => (row as Record<string, unknown>)[key]);
  const collator = new Intl.Collator(options.locale, { numeric: true, sensitivity: 'base' });
  const isEmpty = (v: unknown) => v === null || v === undefined || v === '';

  return rows
    .map((row, index) => ({ row, index, values: keys.map(({ key }) => read(row, key)) }))
    .sort((a, b) => {
      for (const [i, key] of keys.entries()) {
        const left = a.values[i],
          right = b.values[i];
        if (isEmpty(left) || isEmpty(right)) {
          if (isEmpty(left) !== isEmpty(right)) return isEmpty(left) ? 1 : -1;
          continue;
        }
        const result = compare(left, right, collator);
        if (result) return key.direction === 'ascending' ? result : -result;
      }
      return a.index - b.index;
    })
    .map((entry) => entry.row);
}

function compare(a: unknown, b: unknown, collator: Intl.Collator): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return collator.compare(String(a), String(b));
}

export function nextSorts(
  current: readonly VdSort[],
  key: string,
  extend: boolean,
): readonly VdSort[] {
  if (!extend) return [vdNextSort(current[0] ?? null, key)];
  const active = current.find((item) => item.key === key);
  if (!active) return [...current, vdNextSort(null, key)];
  return active.direction === 'descending'
    ? current.filter((item) => item !== active)
    : current.map((item) => (item === active ? vdNextSort(active, key) : item));
}
