export interface Cell {
  r: number;
  c: number;
}
export function rectangle(a: Cell, b: Cell) {
  return {
    top: Math.min(a.r, b.r),
    bottom: Math.max(a.r, b.r),
    left: Math.min(a.c, b.c),
    right: Math.max(a.c, b.c),
  };
}
export function clamp({ r, c }: Cell, rows: number, cols: number) {
  return { r: Math.max(0, Math.min(rows - 1, r)), c: Math.max(0, Math.min(cols - 1, c)) };
}
export function move(
  cell: Cell,
  key: string,
  rows: number,
  cols: number,
  page: number,
  rtl: boolean,
  ctrl: boolean,
  shift: boolean,
) {
  let { r, c } = cell;
  switch (key) {
    case 'ArrowRight':
      c += rtl ? -1 : 1;
      break;
    case 'ArrowLeft':
      c += rtl ? 1 : -1;
      break;
    case 'ArrowDown':
      r++;
      break;
    case 'ArrowUp':
      r--;
      break;
    case 'Home':
      c = 0;
      if (ctrl) r = 0;
      break;
    case 'End':
      c = cols - 1;
      if (ctrl) r = rows - 1;
      break;
    case 'PageUp':
      r -= page;
      break;
    case 'PageDown':
      r += page;
      break;
    case 'Enter':
      r += shift ? -1 : 1;
      break;
    case 'Tab': {
      const index = Math.max(0, Math.min(rows * cols - 1, r * cols + c + (shift ? -1 : 1)));
      return { r: Math.floor(index / cols), c: index % cols };
    }
    default:
      return null;
  }
  return clamp({ r, c }, rows, cols);
}
