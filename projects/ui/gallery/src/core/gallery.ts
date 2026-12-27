export function boundedIndex(index: number | null, count: number): number | null {
  return index === null || !count || !Number.isInteger(index)
    ? null
    : Math.min(count - 1, Math.max(0, index));
}

export function swipeKey(dx: number, dy: number): string | null {
  if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy) * 1.5) return null;
  return dx < 0 ? 'ArrowRight' : 'ArrowLeft';
}
