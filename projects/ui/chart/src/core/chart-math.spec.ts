import {
  vdArcPath,
  vdAreaPath,
  vdBands,
  vdBarPath,
  vdDonutAngles,
  vdDonutSlices,
  vdExtent,
  vdLinePath,
  vdLinearScale,
  vdNearestIndex,
  vdNiceTicks,
  vdRangeNotes,
  vdStack,
} from './chart-math';

describe('chart math', () => {
  it('maps a linear domain onto a range, including inverted ranges', () => {
    const y = vdLinearScale([0, 100], [200, 0]);
    expect(y(0)).toBe(200);
    expect(y(50)).toBe(100);
    expect(y(100)).toBe(0);
  });

  it('produces round ticks that include zero', () => {
    expect(vdNiceTicks(0, 87)).toEqual([0, 20, 40, 60, 80, 100]);
    expect(vdNiceTicks(0, 4.2)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(vdNiceTicks(-30, 45)).toEqual([-40, -20, 0, 20, 40, 60]);
    expect(vdNiceTicks(0, 0)).toEqual([0, 1]);
    expect(vdNiceTicks(12, 980, 4)).toEqual([0, 250, 500, 750, 1000]);
  });

  it('fits ticks to the data when zero is not required', () => {
    expect(vdNiceTicks(92, 147, 4, false)).toEqual([80, 100, 120, 140, 160]);
    expect(vdNiceTicks(-30, 45, 5, false)).toEqual([-40, -20, 0, 20, 40, 60]);
    expect(vdNiceTicks(120, 120, 5, false)).toEqual([119, 119.5, 120, 120.5, 121]);
  });

  it('extends the extent to zero only by default', () => {
    const series = [{ name: 'bpm', values: [96, null, 147, 120] }];
    expect(vdExtent(series, 4, false)).toEqual([0, 147]);
    expect(vdExtent(series, 4, false, false)).toEqual([96, 147]);
    expect(vdExtent([{ name: 'empty', values: [null] }], 1, false, false)).toEqual([0, 0]);
  });

  it('labels every category a range covers, joining overlaps', () => {
    const notes = vdRangeNotes(
      [
        { from: 1, to: 2, label: 'Set 1' },
        { from: 4, to: 2, label: 'Rest' },
      ],
      6,
    );
    expect(notes).toEqual([null, 'Set 1', 'Set 1, Rest', 'Rest', 'Rest', null]);
  });

  it('splits a range into bands and finds the nearest one', () => {
    const b = vdBands(4, [0, 400]);
    expect(b.map((x) => x.center)).toEqual([50, 150, 250, 350]);
    expect(vdNearestIndex(-20, 4, [0, 400])).toBe(0);
    expect(vdNearestIndex(260, 4, [0, 400])).toBe(2);
    expect(vdNearestIndex(999, 4, [0, 400])).toBe(3);
    expect(vdNearestIndex(10, 0, [0, 400])).toBe(-1);
  });

  it('stacks positives up and negatives down; extent covers totals', () => {
    const series = [
      { name: 'a', values: [3, -2] },
      { name: 'b', values: [4, -1] },
    ];
    expect(vdStack(series, 2)).toEqual([
      [
        { from: 0, to: 3 },
        { from: 0, to: -2 },
      ],
      [
        { from: 3, to: 7 },
        { from: -2, to: -3 },
      ],
    ]);
    expect(vdExtent(series, 2, true)).toEqual([-3, 7]);
    expect(vdExtent(series, 2, false)).toEqual([-2, 4]);
  });

  it('rounds only the data end of a bar and skips zero-length bars', () => {
    const up = vdBarPath(50, 20, 200, 100, 4, 'vertical');
    expect(up.startsWith('M40,200 L40,104 Q40,100 44,100')).toBe(true);
    expect(up.endsWith('L60,200 Z')).toBe(true);
    expect(vdBarPath(50, 20, 200, 200, 4, 'vertical')).toBe('');
    const right = vdBarPath(30, 10, 0, 80, 4, 'horizontal');
    expect(right.startsWith('M0,25 L76,25 Q80,25 80,29')).toBe(true);
  });

  it('breaks lines and areas at missing values', () => {
    const pts = [[0, 10], [10, 20], null, [30, 5], [40, 0]] as const;
    expect(vdLinePath(pts)).toBe('M0,10L10,20M30,5L40,0');
    expect(vdAreaPath(pts, 50)).toBe('M0,50L0,10L10,20L10,50ZM30,50L30,5L40,0L40,50Z');
  });

  it('orders donut parts largest first and merges the smallest past the slice limit', () => {
    const slices = vdDonutSlices(
      ['Кава', 'Їжа', 'Порожньо', 'Таксі', 'Кіно', 'Мінус'],
      [10, 50, 0, 25, 15, -5],
      3,
      'Інше',
    );
    expect(slices.map((s) => [s.label, s.value, s.share, s.rest])).toEqual([
      ['Їжа', 50, 0.5, false],
      ['Таксі', 25, 0.25, false],
      ['Інше', 25, 0.25, true],
    ]);
    expect(vdDonutSlices(['А', 'Б'], [3, 1], 2, 'Інше').map((s) => s.label)).toEqual(['А', 'Б']);
    expect(vdDonutSlices(['А'], [0], 6, 'Інше')).toEqual([]);
  });

  it('turns shares into consecutive clockwise angles', () => {
    expect(vdDonutAngles([0.25, 0.75])).toEqual([
      [0, Math.PI / 2],
      [Math.PI / 2, 2 * Math.PI],
    ]);
  });

  it('draws ring segments, and a full turn without a seam', () => {
    expect(vdArcPath(50, 50, 50, 30, 0, Math.PI / 2)).toBe(
      'M50 0 A50 50 0 0 1 100 50 L80 50 A30 30 0 0 0 50 20Z',
    );
    expect(vdArcPath(50, 50, 50, 30, 0, (3 * Math.PI) / 2)).toContain('A50 50 0 1 1 0 50');
    expect(vdArcPath(50, 50, 50, 30, 0, 2 * Math.PI)).toBe(
      'M50 0 A50 50 0 1 1 50 100 A50 50 0 1 1 50 0Z M50 20 A30 30 0 1 0 50 80 A30 30 0 1 0 50 20Z',
    );
  });
});
