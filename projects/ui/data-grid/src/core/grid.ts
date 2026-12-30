import { vdParseIso, vdParseDate } from '@vadem/ui/calendar';
import { Cell, rectangle } from './range';

export interface VdGridColumn<R> {
  key: keyof R & string;
  label: string;
  type: 'text' | 'number' | 'date' | 'boolean' | 'choice';
  width?: number;
  options?: readonly { value: string; label: string }[];
  readonly?: boolean;
  required?: boolean;
  validate?: (value: unknown, row: R) => string | null;
}
export interface VdGridChange<R> {
  row: string | number;
  column: keyof R & string;
  previous: unknown;
  value: unknown;
}

export function gridValues(locale: string) {
  const dates = new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const numbers = new Intl.NumberFormat(locale, { maximumFractionDigits: 20 });
  const group = numbers.formatToParts(123456).find((part) => part.type === 'group')?.value;
  const decimal = numbers.formatToParts(1.2).find((part) => part.type === 'decimal')?.value ?? '.';

  function format<R>(col: VdGridColumn<R>, value: unknown) {
    if (value == null) return '';
    switch (col.type) {
      case 'date': {
        const date = vdParseIso(String(value));
        return date ? dates.format(date) : '';
      }
      case 'number':
        return numbers.format(Number(value));
      case 'choice':
        return col.options?.find((o) => o.value === value)?.label ?? String(value);
      case 'boolean':
        return value ? 'TRUE' : 'FALSE';
      default:
        return String(value);
    }
  }
  function parse<R>(col: VdGridColumn<R>, raw: string) {
    if (col.type === 'text') return raw;
    const s = raw.trim();
    if (!s) return col.type === 'boolean' ? false : null;
    switch (col.type) {
      case 'date':
        return vdParseDate(s, locale) ?? undefined;
      case 'number': {
        let n = s.replaceAll(/\s/g, '');
        if (group && n.includes(group)) {
          const localized = Number(n.replaceAll(group, '').replace(decimal, '.'));
          if (Number.isFinite(localized) && numbers.format(localized) === s) return localized;
        }
        n = n.replace(',', '.');
        return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(n) && Number.isFinite(+n) ? +n : undefined;
      }
      case 'choice':
        return col.options?.find((o) =>
          [o.value, o.label].some(
            (v) => v.toLocaleLowerCase(locale) === s.toLocaleLowerCase(locale),
          ),
        )?.value;
      case 'boolean':
        return /^(true|1)$/i.test(s) ? true : /^(false|0)$/i.test(s) ? false : undefined;
    }
  }
  return { format, parse };
}

export function apply<R>(
  rows: readonly R[],
  columns: readonly VdGridColumn<R>[],
  key: keyof R & string,
  active: Cell,
  anchor: Cell,
  block: string[][] | null,
  parse: ReturnType<typeof gridValues>['parse'],
  messages: { invalid: string; required: string },
  locked = false,
) {
  const range = rectangle(active, anchor);
  const fill = !block || (block.length === 1 && block[0].length === 1);
  const changes: VdGridChange<R>[] = [];
  let next: R[] | undefined;
  let skipped = 0,
    accepted = 0;
  let error: string | null = null;
  const height = fill ? range.bottom - range.top + 1 : block.length;
  for (let i = 0; i < height; i++) {
    const r = (fill ? range.top : active.r) + i;
    const row = rows[r];
    let updated: R | undefined;
    const width = fill ? range.right - range.left + 1 : block[i].length;
    for (let j = 0; j < width; j++) {
      const col = columns[(fill ? range.left : active.c) + j];
      if (locked || !row || !col || col.readonly || col.key === key || (!block && col.required)) {
        skipped++;
        continue;
      }
      const raw = fill ? (block?.[0][0] ?? '') : block[i][j];
      const value = parse(col, raw);
      const problem =
        value === undefined
          ? messages.invalid
          : col.required && !raw.trim()
            ? messages.required
            : col.validate?.(value, row);
      if (problem != null) {
        error = problem;
        skipped++;
        continue;
      }
      accepted++;
      const previous = row[col.key];
      if (Object.is(previous, value)) continue;
      changes.push({ row: row[key] as string | number, column: col.key, previous, value });
      next ??= rows.slice();
      updated ??= { ...row };
      updated[col.key] = value as R[typeof col.key];
      next[r] = updated;
    }
  }
  return { rows: next ?? rows, changes, error, skipped, accepted };
}
