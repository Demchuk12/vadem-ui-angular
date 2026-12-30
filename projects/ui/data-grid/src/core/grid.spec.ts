import { apply, gridValues, VdGridColumn } from './grid';
import { rectangle, move } from './range';
import { parseTsv, serialize } from './tsv';

const origin = { r: 0, c: 0 };
const { format, parse } = gridValues('uk');
const rows = [
  { id: 1, name: 'Milk', price: 3 },
  { id: 2, name: 'Tea', price: 4 },
  { id: 3, name: 'Coffee', price: 5 },
];
const columns: VdGridColumn<(typeof rows)[number]>[] = [
  { key: 'name', label: 'Item', type: 'text', required: true },
  {
    key: 'price',
    label: 'Price',
    type: 'number',
    validate: (n) => (Number(n) < 0 ? 'negative' : null),
  },
  { key: 'id', label: 'Code', type: 'number', readonly: true },
];
const paste = (data: string[][] | null, anchor = origin) =>
  apply(rows, columns, 'id', origin, anchor, data, parse, {
    invalid: 'invalid',
    required: 'required',
  });

describe('grid operations', () => {
  it('normalizes selection and bounds movement', () => {
    expect(rectangle({ r: 3, c: 1 }, { r: 1, c: 5 })).toEqual({
      top: 1,
      left: 1,
      bottom: 3,
      right: 5,
    });
    const step = (key: string, at = origin, shift = false) =>
      move(at, key, 10000, 3, 9, true, true, shift);
    expect(step('End')).toEqual({ r: 9999, c: 2 });
    expect(step('ArrowLeft')).toEqual({ r: 0, c: 1 });
    expect(step('PageDown')).toEqual({ r: 9, c: 0 });
    expect(step('Tab', { r: 1, c: 0 }, true)).toEqual({ r: 0, c: 2 });
    expect(step('Tab', { r: 0, c: 2 })).toEqual({ r: 1, c: 0 });
    expect(step('Enter', origin, true)).toEqual(origin);
  });
  it('round trips quoted TSV including CRLF, tabs and embedded quotes', () => {
    const data = [
      ['a\tb', '"Hi"', 'a\r\nb'],
      ['', 'c', ''],
    ];
    expect(parseTsv(serialize(data) + '\r\n')).toEqual(data);
    expect(parseTsv('a\rb\r\nc\n')).toEqual([['a'], ['b'], ['c']]);
    expect(parseTsv('')).toEqual([['']]);
  });
  it('parses localized numbers, dates, choices and booleans', () => {
    const price = columns[1];
    for (const s of ['1 234,5', '1234.5', format(price, 1234.5)])
      expect(parse(price, s)).toBe(1234.5);
    for (const locale of ['en', 'de', 'pl', 'uk']) {
      const codec = gridValues(locale);
      for (const number of [1234, 1234.56, -1234567, 0.025])
        expect(codec.parse(price, codec.format(price, number))).toBe(number);
    }
    expect(parse(price, '3.1.4')).toBeUndefined();
    expect(parse(price, '')).toBeNull();
    const date = { ...price, type: 'date' } as const;
    expect(parse(date, '29.02.2024')).toBe('2024-02-29');
    expect(parse(date, format(date, '2026-12-01'))).toBe('2026-12-01');
    expect(parse(date, '2026-02-29')).toBeUndefined();
    const choice = { ...price, type: 'choice', options: [{ value: 'tea', label: 'Чай' }] } as const;
    for (const s of ['TEA', 'чай']) expect(parse(choice, s)).toBe('tea');
    expect(parse({ ...price, type: 'boolean' }, 'false')).toBe(false);
  });
  it('skips invalid, locked and excess destinations and shares unchanged rows', () => {
    const result = paste([['Water', '-1', '9', 'x'], ['', '4'], ['Coffee', 'bad'], ['extra']]);
    expect(result.skipped).toBe(6);
    expect(result.changes).toEqual([{ row: 1, column: 'name', previous: 'Milk', value: 'Water' }]);
    expect(result.rows[0]).not.toBe(rows[0]);
    expect(result.rows[1]).toBe(rows[1]);
    expect(rows[0].name).toBe('Milk');
  });
  it('fills and clears rectangles without clearing required values', () => {
    const anchor = { r: 1, c: 1 };
    expect(paste([['5']], anchor).changes).toHaveLength(4);
    expect(paste(null, anchor).changes.map((x) => x.value)).toEqual([null, null]);
    expect(paste([['Milk']]).rows).toBe(rows);
  });
  it('never changes the key or a readonly column', () => {
    const [name, price, id] = columns;
    const open = [name, { ...price, readonly: true }, { ...id, readonly: false }];
    const texts = { invalid: 'invalid', required: 'required' };
    const result = apply(rows, open, 'id', origin, origin, [['Water', '7', '9']], parse, texts);
    expect(result.changes.map((change) => change.column)).toEqual(['name']);
    expect(result.skipped).toBe(2);
  });
});
