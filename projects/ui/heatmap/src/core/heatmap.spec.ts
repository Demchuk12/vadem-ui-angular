import { vdHeatmapLayout, vdHeatmapMove, vdHeatmapRange, vdHeatmapStep } from './heatmap';

describe('heatmap core', () => {
  it('computes min and max ignoring nulls and non-finite values', () => {
    expect(
      vdHeatmapRange(
        [
          [null, 10, 40],
          [5, Number.NaN, 25],
        ],
        2,
        3,
      ),
    ).toEqual([5, 40]);
    expect(vdHeatmapRange([[null, null]], 1, 2)).toBeNull();
  });

  it.each([
    { value: null, min: 0, max: 100, expected: null },
    { value: Number.NaN, min: 0, max: 100, expected: null },
    { value: 0, min: 0, max: 100, expected: 1 },
    { value: 19, min: 0, max: 100, expected: 1 },
    { value: 20, min: 0, max: 100, expected: 2 },
    { value: 50, min: 0, max: 100, expected: 3 },
    { value: 79, min: 0, max: 100, expected: 4 },
    { value: 80, min: 0, max: 100, expected: 5 },
    { value: 100, min: 0, max: 100, expected: 5 },
    { value: 42, min: 42, max: 42, expected: 3 },
  ])('maps $value over [$min..$max] -> step $expected', ({ value, min, max, expected }) => {
    expect(vdHeatmapStep(value, min, max)).toBe(expected);
  });

  it.each([
    { key: 'ArrowRight', ctrl: false, row: 1, col: 1, expected: { row: 1, col: 2 } },
    { key: 'ArrowLeft', ctrl: false, row: 1, col: 0, expected: { row: 1, col: 0 } },
    { key: 'ArrowDown', ctrl: false, row: 1, col: 1, expected: { row: 2, col: 1 } },
    { key: 'ArrowUp', ctrl: false, row: 0, col: 2, expected: { row: 0, col: 2 } },
    { key: 'Home', ctrl: false, row: 1, col: 2, expected: { row: 1, col: 0 } },
    { key: 'End', ctrl: false, row: 1, col: 0, expected: { row: 1, col: 3 } },
    { key: 'Home', ctrl: true, row: 2, col: 3, expected: { row: 0, col: 0 } },
    { key: 'End', ctrl: true, row: 0, col: 0, expected: { row: 2, col: 3 } },
    { key: 'Tab', ctrl: false, row: 0, col: 0, expected: null },
  ])('moves on $key (ctrl=$ctrl) from ($row,$col)', ({ key, ctrl, row, col, expected }) => {
    expect(vdHeatmapMove(key, ctrl, row, col, 3, 4)).toEqual(expected);
  });

  it('scrolls only when cells would fall under 16px', () => {
    const compact = vdHeatmapLayout(280, 5, 7, 48);
    expect(compact.scrollable).toBe(false);
    expect(compact.cellW).toBeGreaterThanOrEqual(16);
    expect(compact.svgWidth).toBe(280);

    const wide = vdHeatmapLayout(280, 7, 24, 48);
    expect(wide.scrollable).toBe(true);
    expect(wide.cellW).toBe(16);
    expect(wide.svgWidth).toBeGreaterThan(280);
  });
});
