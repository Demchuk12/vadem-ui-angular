import {
  vdNearestScatterPoint,
  vdScatterExtent,
  vdScatterMarkerPath,
  vdScatterOrder,
  vdScatterShape,
} from './scatter';

describe('scatter core', () => {
  it.each([
    { index: 0, expected: 'circle' },
    { index: 1, expected: 'square' },
    { index: 2, expected: 'triangle' },
    { index: 3, expected: 'diamond' },
    { index: 4, expected: 'circle' },
  ])('assigns distinct marker shape for series $index -> $expected', ({ index, expected }) => {
    expect(vdScatterShape(index)).toBe(expected);
  });

  it('draws distinct non-empty paths for each marker shape', () => {
    const paths = (['circle', 'square', 'triangle', 'diamond'] as const).map((shape) =>
      vdScatterMarkerPath(shape, 50, 50, 4),
    );
    expect(new Set(paths).size).toBe(4);
    expect(paths.every((d) => d.startsWith('M') && d.endsWith('Z'))).toBe(true);
  });

  it('orders points by x then y across all series and skips non-finite values', () => {
    const ordered = vdScatterOrder([
      {
        name: 'A',
        points: [
          { x: 30, y: 20 },
          { x: 10, y: 40 },
          { x: Number.NaN, y: 10 },
        ],
      },
      {
        name: 'B',
        points: [
          { x: 10, y: 15, label: 'low' },
          { x: 20, y: 5 },
        ],
      },
    ]);
    expect(ordered).toEqual([
      { seriesIndex: 1, pointIndex: 0, x: 10, y: 15, label: 'low' },
      { seriesIndex: 0, pointIndex: 1, x: 10, y: 40, label: undefined },
      { seriesIndex: 1, pointIndex: 1, x: 20, y: 5, label: undefined },
      { seriesIndex: 0, pointIndex: 0, x: 30, y: 20, label: undefined },
    ]);
    expect(vdScatterExtent(ordered)).toEqual({ x: [10, 30], y: [5, 40] });
    expect(vdScatterExtent([])).toEqual({ x: [0, 1], y: [0, 1] });
  });

  it.each([
    { px: 102, py: 98, expected: 0 },
    { px: 120, py: 100, expected: 0 },
    { px: 195, py: 210, expected: 1 },
    { px: 150, py: 150, expected: -1 },
  ])('finds nearest point within 24px at ($px, $py) -> $expected', ({ px, py, expected }) => {
    const coords = [
      [100, 100],
      [200, 200],
    ] as const;
    expect(vdNearestScatterPoint(px, py, coords, 24)).toBe(expected);
  });
});
