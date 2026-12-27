const overscan = 5;

export function virtualRange(count: number, height: number, viewport = 400, offset = 0) {
  const top = Math.max(0, Math.min(offset, count * height - viewport));
  const start = Math.max(0, Math.floor(top / height) - overscan);
  const end = Math.min(count, Math.ceil((top + viewport) / height) + overscan);
  return { start, end, before: start * height, after: (count - end) * height };
}

export function revealRow(
  index: number,
  height: number,
  origin: number,
  inset: number,
  viewport: number,
  scroll: number,
) {
  const top = origin + index * height;
  return Math.max(
    0,
    Math.min(Math.floor(top - inset), Math.max(scroll, Math.ceil(top + height - viewport))),
  );
}
