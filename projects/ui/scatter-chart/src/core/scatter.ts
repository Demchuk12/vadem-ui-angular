/**
 * Framework-agnostic scatter chart geometry: ordering, 2D nearest-point lookup, extents and
 * distinct marker shapes (circle, square, triangle, diamond). No DOM access.
 */

export interface VdScatterPoint {
  x: number;
  y: number;
  label?: string;
}

export interface VdScatterSeries {
  name: string;
  points: readonly VdScatterPoint[];
}

export interface VdScatterPointClick {
  seriesIndex: number;
  pointIndex: number;
}

export interface VdScatterOrderedPoint {
  seriesIndex: number;
  pointIndex: number;
  x: number;
  y: number;
  label?: string;
}

export type VdScatterShape = 'circle' | 'square' | 'triangle' | 'diamond';

const SHAPES: readonly VdScatterShape[] = ['circle', 'square', 'triangle', 'diamond'];

const round = (n: number) => Math.round(n * 100) / 100;

/** Distinct marker shape per series so series remain separable in grayscale and forced colors. */
export function vdScatterShape(seriesIndex: number): VdScatterShape {
  return SHAPES[((seriesIndex % SHAPES.length) + SHAPES.length) % SHAPES.length];
}

/** SVG path of an 8px (`radius = 4`) marker centred at `(cx, cy)`. */
export function vdScatterMarkerPath(
  shape: VdScatterShape,
  cx: number,
  cy: number,
  radius = 4,
): string {
  switch (shape) {
    case 'square': {
      const s = radius * 0.88;
      return `M${round(cx - s)},${round(cy - s)}H${round(cx + s)}V${round(cy + s)}H${round(cx - s)}Z`;
    }
    case 'triangle':
      return `M${round(cx)},${round(cy - radius * 1.15)}L${round(cx + radius * 1.1)},${round(cy + radius * 0.85)}L${round(cx - radius * 1.1)},${round(cy + radius * 0.85)}Z`;
    case 'diamond':
      return `M${round(cx)},${round(cy - radius * 1.15)}L${round(cx + radius * 1.15)},${round(cy)}L${round(cx)},${round(cy + radius * 1.15)}L${round(cx - radius * 1.15)},${round(cy)}Z`;
    default:
      return (
        `M${round(cx - radius)},${round(cy)}` +
        `a${round(radius)},${round(radius)} 0 1,0 ${round(radius * 2)},0` +
        `a${round(radius)},${round(radius)} 0 1,0 ${round(-radius * 2)},0Z`
      );
  }
}

/** All finite points across series, ordered by `x` then `y` for predictable keyboard exploration. */
export function vdScatterOrder(series: readonly VdScatterSeries[]): VdScatterOrderedPoint[] {
  const list: VdScatterOrderedPoint[] = [];
  series.forEach((s, seriesIndex) => {
    s.points.forEach((p, pointIndex) => {
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
      list.push({ seriesIndex, pointIndex, x: p.x, y: p.y, label: p.label });
    });
  });
  return list.sort(
    (a, b) =>
      a.x - b.x || a.y - b.y || a.seriesIndex - b.seriesIndex || a.pointIndex - b.pointIndex,
  );
}

/** Data bounds on both axes, never forced to zero. */
export function vdScatterExtent(points: readonly VdScatterOrderedPoint[]): {
  x: readonly [number, number];
  y: readonly [number, number];
} {
  if (!points.length) {
    return { x: [0, 1] as const, y: [0, 1] as const };
  }
  let xMin = Infinity;
  let xMax = -Infinity;
  let yMin = Infinity;
  let yMax = -Infinity;
  for (const p of points) {
    if (p.x < xMin) xMin = p.x;
    if (p.x > xMax) xMax = p.x;
    if (p.y < yMin) yMin = p.y;
    if (p.y > yMax) yMax = p.y;
  }
  return { x: [xMin, xMax] as const, y: [yMin, yMax] as const };
}

/** Index of the nearest point within `maxDistance` px of `(px, py)`, or `-1` when none is close. */
export function vdNearestScatterPoint(
  px: number,
  py: number,
  coords: readonly (readonly [number, number])[],
  maxDistance = 24,
): number {
  let best = -1;
  let bestDist = maxDistance;
  for (let i = 0; i < coords.length; i++) {
    const [cx, cy] = coords[i];
    const d = Math.hypot(px - cx, py - cy);
    if (d <= bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}
