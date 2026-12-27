import { describe, it, expect } from 'vitest';
import { orderColumns, moveColumns, columnWidth, pinOffsets } from './columns';

const columns = [
  { key: 'a' },
  { key: 'b' },
  { key: 'c', pinned: 'end' },
  { key: 'd', pinned: 'start' },
] as const;
describe('column layout', () => {
  it.each([
    { order: [], result: 'dabc' },
    { order: ['c', 'b', 'b', 'unknown'], result: 'dbac' },
    { order: ['a', 'd'], result: 'dabc' },
  ])('orders $order without crossing pin groups', ({ order, result }) => {
    expect(
      orderColumns(columns, order)
        .map((c) => c.key)
        .join(''),
    ).toBe(result);
  });
  it.each([
    ['a', 1, 'dbac'],
    ['b', -1, 'dbac'],
    ['d', 1, undefined],
    ['x', 1, undefined],
    ['a', -1, undefined],
  ] as const)('moves %s by %i', (key, delta, result) => {
    const sorted = orderColumns(columns, []);
    expect(moveColumns(sorted, sorted, key, delta)?.join('')).toBe(result);
  });
  it.each([
    [undefined, undefined, undefined, 64],
    [140, 80, 20, 80],
    [140, 80, 200, 200],
    [100, undefined, NaN, 100],
    [50, undefined, undefined, 64],
  ])('resolves width %s min %s override %s', (width, minWidth, value, expected) => {
    expect(
      columnWidth({ key: 'a', width, minWidth }, new Map(value == null ? [] : [['a', value]])),
    ).toBe(expected);
  });
  it.each([
    [680, 5],
    [679, 0],
  ])('handles both edges at %i px', (viewport, count) => {
    const pins = pinOffsets(
      [
        { key: 'a', pinned: 'start' },
        { key: 'b', pinned: 'start' },
        { key: 'c' },
        { key: 'd', pinned: 'end' },
        { key: 'e', pinned: 'end' },
      ],
      1,
      [40, 60, 70, 500, 80, 90],
      viewport,
    );
    expect(pins.size).toBe(count);
    if (count) {
      expect(pins.get(2)).toEqual({ side: 'start', offset: 100 });
      expect(pins.get(4)).toEqual({ side: 'end', offset: 90 });
      expect(pins.has(3)).toBe(false);
    }
  });
});
