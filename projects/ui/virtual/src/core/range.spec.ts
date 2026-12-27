import { describe, expect, it } from 'vitest';
import { revealRow, virtualRange } from './range';

describe('virtualRange', () => {
  it.each([
    [0, 40, 400, 20, 0, 0],
    [3, 40, 400, 0, 0, 3],
    [100, 40, 400, -50, 0, 15],
    [100, 40, 400, 400, 5, 25],
    [100, 40, 400, 401, 5, 26],
    [100, 20.5, 205, 410, 15, 35],
    [100000, 40, 400, 3999600, 99985, 100000],
    [20, 40, 400, 3999600, 5, 20],
  ])('windows %i rows of %f px in %i px at %i', (count, height, viewport, offset, start, end) => {
    expect(virtualRange(count, height, viewport, offset)).toEqual({
      start,
      end,
      before: start * height,
      after: (count - end) * height,
    });
  });
  it.each([
    [0, 0, 0],
    [0, 500, 60],
    [10, 400, 400],
    [10, 500, 460],
    [12, 400, 420],
  ])('minimally reveals row %i at scroll %i', (index, scroll, expected) => {
    expect(revealRow(index, 40, 100, 40, 200, scroll)).toBe(expected);
  });
});
