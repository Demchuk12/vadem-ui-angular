/**
 * Framework-agnostic chart geometry: scales, ticks, stacking and SVG paths.
 * No DOM access; every function is pure and unit-tested.
 */

export interface VdChartSeries {
  name: string;
  /** One value per category; `null` = missing (a gap, never zero). */
  values: readonly (number | null)[];
}

/** Emitted when an interactive bar, line or donut chart point is activated. */
export interface VdChartPointClick {
  categoryIndex: number;
  seriesIndex: number | null;
  category: string;
}

/** Average glyph width of 12px UI text, used to reserve room for axis labels. */
const VD_CHART_CHAR_PX = 7.4;
const VD_CHART_AXIS_FONT_GAP = 8;

/** Pixel width reserved for the widest label in an axis set. */
export function vdAxisLabelWidth(labels: readonly string[]): number {
  return Math.max(...labels.map((l) => l.length), 1) * VD_CHART_CHAR_PX + VD_CHART_AXIS_FONT_GAP;
}

/** Centre of a label near `x`, moved inwards just enough to stay inside `width`. */
export function vdKeepInside(x: number, text: string, width: number): number {
  const half = (text.length * VD_CHART_CHAR_PX) / 2;
  return Math.max(half, Math.min(x, width - half));
}

/** Trim an axis label to fit `maxPx` so long names never spill outside the SVG box. */
export function vdTruncateLabel(text: string, maxPx: number): string {
  const maxChars = Math.max(1, Math.floor(maxPx / VD_CHART_CHAR_PX));
  if (text.length <= maxChars) return text;
  if (maxChars <= 1) return '…';
  return `${text.slice(0, maxChars - 1).trimEnd()}…`;
}

/** Every `k`-th axis label so neighbouring labels never overlap. */
export function vdLabelEvery(count: number, maxLabelWidth: number, available: number): number {
  const fit = Math.max(1, Math.floor(available / Math.max(1, maxLabelWidth)));
  return Math.max(1, Math.ceil(count / fit));
}

/** A bar on its band: `center` and `thickness` across, `from` to `end` along the value axis. */
export interface VdBar {
  center: number;
  thickness: number;
  from: number;
  end: number;
}

export function vdBarContains(bar: VdBar, cross: number, along: number): boolean {
  return (
    Math.abs(cross - bar.center) <= bar.thickness / 2 &&
    along >= Math.min(bar.from, bar.end) &&
    along <= Math.max(bar.from, bar.end)
  );
}

/** Series index of the closest dot within `maxDistance` px of `(px, py)`, or `null`. */
export function vdNearestSeriesDot(
  px: number,
  py: number,
  points: readonly VdPoint[],
  maxDistance = 10,
): number | null {
  let best: number | null = null;
  let bestDist = maxDistance;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (!p) continue;
    const d = Math.hypot(px - p[0], py - p[1]);
    if (d <= bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

/**
 * A highlighted stretch of categories, drawn behind the marks (a set, a sale, an outage).
 * `from` and `to` are category indexes, inclusive. `tone` becomes `data-tone`: `neutral`
 * (default) and `accent` are styled by the library; any other name is styled by the
 * application through `--vd-chart-range-fill`.
 */
export interface VdChartRange {
  from: number;
  to: number;
  label: string;
  tone?: string;
}

/** Label of every range covering each category, joined; `null` where none applies. */
export function vdRangeNotes(ranges: readonly VdChartRange[], count: number): (string | null)[] {
  return Array.from({ length: count }, (_, i) => {
    const labels = ranges
      .filter((r) => i >= Math.min(r.from, r.to) && i <= Math.max(r.from, r.to))
      .map((r) => r.label);
    return labels.length ? labels.join(', ') : null;
  });
}

export interface VdLinearScale {
  domain: readonly [number, number];
  range: readonly [number, number];
  (value: number): number;
}

export function vdLinearScale(
  domain: readonly [number, number],
  range: readonly [number, number],
): VdLinearScale {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const span = d1 - d0 || 1;
  const scale = ((value: number) => r0 + ((value - d0) / span) * (r1 - r0)) as VdLinearScale;
  return Object.assign(scale, { domain, range });
}

/** Round numbers for an axis: 1, 2, 2.5 or 5 times a power of ten. Always includes zero. */
export function vdNiceTicks(min: number, max: number, target = 5, includeZero = true): number[] {
  let lo = includeZero ? Math.min(0, min) : min;
  let hi = includeZero ? Math.max(0, max) : max;
  if (lo === hi) {
    if (includeZero) return [0, 1];
    lo -= 1;
    hi += 1;
  }
  const raw = (hi - lo) / Math.max(1, target);
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? 10 * power;
  const start = Math.floor(lo / step) * step;
  const end = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= end + step / 2; v += step) ticks.push(Number(v.toFixed(10)));
  return ticks;
}

export interface VdBand {
  /** Start of each band. */
  start: number;
  /** Centre of each band. */
  center: number;
  /** Band width including its share of padding. */
  step: number;
}

/** Evenly spaced bands across `range` for `count` categories. */
export function vdBands(count: number, range: readonly [number, number]): VdBand[] {
  const [r0, r1] = range;
  const step = count > 0 ? (r1 - r0) / count : 0;
  return Array.from({ length: count }, (_, i) => ({
    start: r0 + i * step,
    center: r0 + (i + 0.5) * step,
    step,
  }));
}

/** Index of the band nearest to `position` (pointer or keyboard), clamped. */
export function vdNearestIndex(position: number, count: number, range: readonly [number, number]) {
  if (count <= 0) return -1;
  const [r0, r1] = range;
  const t = (position - r0) / (r1 - r0 || 1);
  return Math.min(count - 1, Math.max(0, Math.floor(t * count)));
}

export interface VdStackSegment {
  from: number;
  to: number;
}

/** Stacks positive values upward and negative values downward from zero, per category. */
export function vdStack(series: readonly VdChartSeries[], count: number): VdStackSegment[][] {
  const up = new Array<number>(count).fill(0);
  const down = new Array<number>(count).fill(0);
  return series.map((s) =>
    Array.from({ length: count }, (_, i) => {
      const v = s.values[i] ?? 0;
      if (v >= 0) {
        const seg = { from: up[i], to: up[i] + v };
        up[i] += v;
        return seg;
      }
      const seg = { from: down[i], to: down[i] + v };
      down[i] += v;
      return seg;
    }),
  );
}

/** [min, max] over all values (stacked totals when `stacked`); zero is included by default. */
export function vdExtent(
  series: readonly VdChartSeries[],
  count: number,
  stacked: boolean,
  includeZero = true,
) {
  let min = includeZero ? 0 : Infinity;
  let max = includeZero ? 0 : -Infinity;
  if (stacked) {
    for (const segments of vdStack(series, count))
      for (const seg of segments) {
        min = Math.min(min, seg.to);
        max = Math.max(max, seg.to);
      }
  } else {
    for (const s of series)
      for (const v of s.values) {
        if (v === null || !Number.isFinite(v)) continue;
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
  }
  if (min > max) return [0, 0] as const;
  return [min, max] as const;
}

const r = (n: number) => Math.round(n * 100) / 100;

/**
 * A bar from `base` to `end` along the value axis, `thickness` wide, centred at `center` on the
 * category axis. The data end is rounded (`radius`), the baseline end square.
 */
export function vdBarPath(
  center: number,
  thickness: number,
  base: number,
  end: number,
  radius: number,
  orientation: 'vertical' | 'horizontal',
): string {
  const length = Math.abs(end - base);
  if (length < 0.5) return '';
  const rad = Math.min(radius, thickness / 2, length);
  const a = center - thickness / 2;
  const b = center + thickness / 2;
  const dir = end < base ? -1 : 1;
  const tip = end - dir * rad;
  if (orientation === 'vertical') {
    // Value axis is y; `dir` -1 means the bar grows upward on screen.
    return [
      `M${r(a)},${r(base)}`,
      `L${r(a)},${r(tip)}`,
      `Q${r(a)},${r(end)} ${r(a + rad)},${r(end)}`,
      `L${r(b - rad)},${r(end)}`,
      `Q${r(b)},${r(end)} ${r(b)},${r(tip)}`,
      `L${r(b)},${r(base)}`,
      'Z',
    ].join(' ');
  }
  return [
    `M${r(base)},${r(a)}`,
    `L${r(tip)},${r(a)}`,
    `Q${r(end)},${r(a)} ${r(end)},${r(a + rad)}`,
    `L${r(end)},${r(b - rad)}`,
    `Q${r(end)},${r(b)} ${r(tip)},${r(b)}`,
    `L${r(base)},${r(b)}`,
    'Z',
  ].join(' ');
}

export type VdPoint = readonly [x: number, y: number] | null;

/** Polyline through points; a `null` starts a new segment (missing data is a gap). */
export function vdLinePath(points: readonly VdPoint[]): string {
  let d = '';
  let pen = false;
  for (const p of points) {
    if (!p) {
      pen = false;
      continue;
    }
    d += `${pen ? 'L' : 'M'}${r(p[0])},${r(p[1])}`;
    pen = true;
  }
  return d;
}

/** Closed area between each continuous run of points and the baseline. */
export function vdAreaPath(points: readonly VdPoint[], baseline: number): string {
  const runs: (readonly [number, number])[][] = [[]];
  for (const p of points) {
    if (p) runs[runs.length - 1].push(p);
    else if (runs[runs.length - 1].length) runs.push([]);
  }
  return runs
    .filter((run) => run.length > 1)
    .map(
      (run) =>
        `M${r(run[0][0])},${r(baseline)}` +
        run.map(([x, y]) => `L${r(x)},${r(y)}`).join('') +
        `L${r(run[run.length - 1][0])},${r(baseline)}Z`,
    )
    .join('');
}

/** One part of a donut: what it is, how much, its share of the whole (0..1). */
export interface VdDonutSlice {
  label: string;
  value: number;
  share: number;
  /** Position of the part in the input; -1 for the merged remainder. */
  index: number;
  /** The merged remainder ("Other") when there are more parts than slices. */
  rest: boolean;
}

/**
 * Parts largest first, positive values only. Past `maxSlices`, the smallest parts merge into
 * one remainder slice labelled `otherLabel`, so the ring never needs more colors than the palette.
 */
export function vdDonutSlices(
  labels: readonly string[],
  values: readonly (number | null)[],
  maxSlices: number,
  otherLabel: string,
): VdDonutSlice[] {
  const parts = labels
    .map((label, i) => ({ label, value: values[i] ?? 0, index: i }))
    .filter((p) => Number.isFinite(p.value) && p.value > 0)
    .sort((a, b) => b.value - a.value);
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  const limit = Math.max(1, Math.floor(maxSlices));
  const kept = parts.length > limit ? parts.slice(0, limit - 1) : parts;
  const slices = kept.map((p) => ({ ...p, share: p.value / total, rest: false }));
  if (parts.length > limit) {
    const value = parts.slice(limit - 1).reduce((sum, p) => sum + p.value, 0);
    slices.push({ label: otherLabel, value, share: value / total, index: -1, rest: true });
  }
  return slices;
}

/** Start and end angles (radians, clockwise from 12 o'clock) of consecutive shares. */
export function vdDonutAngles(shares: readonly number[]): [number, number][] {
  let at = 0;
  return shares.map((share) => {
    const start = at;
    at += share * 2 * Math.PI;
    return [start, at];
  });
}

/**
 * A ring segment between radii `inner` and `outer` around (cx, cy), from `start` to `end`
 * (radians, clockwise from 12 o'clock). A full turn is drawn as two closed circles, so it has
 * no seam.
 */
export function vdArcPath(
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  start: number,
  end: number,
): string {
  const at = (angle: number, radius: number) =>
    `${r(cx + radius * Math.sin(angle))} ${r(cy - radius * Math.cos(angle))}`;
  if (end - start >= 2 * Math.PI - 1e-6) {
    const circle = (radius: number, sweep: 0 | 1) =>
      `M${at(0, radius)} A${radius} ${radius} 0 1 ${sweep} ${at(Math.PI, radius)} ` +
      `A${radius} ${radius} 0 1 ${sweep} ${at(0, radius)}Z`;
    return `${circle(outer, 1)} ${circle(inner, 0)}`;
  }
  const large = end - start > Math.PI ? 1 : 0;
  return (
    `M${at(start, outer)} A${outer} ${outer} 0 ${large} 1 ${at(end, outer)} ` +
    `L${at(end, inner)} A${inner} ${inner} 0 ${large} 0 ${at(start, inner)}Z`
  );
}
