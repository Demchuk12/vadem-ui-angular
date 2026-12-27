/**
 * Framework-agnostic heatmap calculations: range, 5-step quantization, 2D keyboard movement
 * and responsive grid layout. No DOM access.
 */

export interface VdHeatmapCellClick {
  row: number;
  column: number;
  value: number | null;
}

export interface VdHeatmapPosition {
  row: number;
  col: number;
}

export interface VdHeatmapLayout {
  x0: number;
  y0: number;
  y1: number;
  cellW: number;
  cellH: number;
  gridWidth: number;
  svgWidth: number;
  svgHeight: number;
  scrollable: boolean;
}

const AXIS_BAND = 22;

/** Minimum and maximum finite values across the matrix, or `null` when every cell is empty. */
export function vdHeatmapRange(
  values: readonly (readonly (number | null)[])[],
  rowCount: number,
  colCount: number,
): readonly [number, number] | null {
  let min = Infinity;
  let max = -Infinity;
  for (let r = 0; r < rowCount; r++) {
    const row = values[r];
    if (!row) continue;
    for (let c = 0; c < colCount; c++) {
      const v = row[c];
      if (v === null || v === undefined || !Number.isFinite(v)) continue;
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  return min <= max ? ([min, max] as const) : null;
}

/**
 * Quantises `value` into `1..steps` over `[min, max]`. Equal bounds map every numeric cell to
 * the middle step; missing values return `null`.
 */
export function vdHeatmapStep(
  value: number | null | undefined,
  min: number,
  max: number,
  steps = 5,
): number | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  if (min === max) return Math.ceil(steps / 2);
  const t = Math.min(1, Math.max(0, (value - min) / (max - min)));
  return Math.min(steps, Math.floor(t * steps) + 1);
}

/**
 * Next cell for 2D grid navigation: arrows in all four directions, Home/End within the row,
 * Ctrl+Home/End to the first/last corner. Returns `null` for non-navigation keys.
 */
export function vdHeatmapMove(
  key: string,
  ctrlKey: boolean,
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
): VdHeatmapPosition | null {
  if (rowCount <= 0 || colCount <= 0) return null;
  const lastRow = rowCount - 1;
  const lastCol = colCount - 1;
  switch (key) {
    case 'ArrowRight':
      return { row, col: Math.min(lastCol, col + 1) };
    case 'ArrowLeft':
      return { row, col: Math.max(0, col - 1) };
    case 'ArrowDown':
      return { row: Math.min(lastRow, row + 1), col };
    case 'ArrowUp':
      return { row: Math.max(0, row - 1), col };
    case 'Home':
      return ctrlKey ? { row: 0, col: 0 } : { row, col: 0 };
    case 'End':
      return ctrlKey ? { row: lastRow, col: lastCol } : { row, col: lastCol };
    default:
      return null;
  }
}

/**
 * Matrix geometry. Only scrolls horizontally when cells would otherwise fall under `minCell` px.
 */
export function vdHeatmapLayout(
  containerWidth: number,
  rowCount: number,
  colCount: number,
  rowLabelWidth: number,
  minCell = 16,
  gap = 2,
  pad = 8,
): VdHeatmapLayout {
  const x0 = containerWidth > 0 ? Math.min(rowLabelWidth, Math.max(40, containerWidth * 0.35)) : 0;
  const availW = Math.max(0, containerWidth - x0 - pad);
  const totalGapX = Math.max(0, colCount - 1) * gap;
  const naturalCellW = colCount > 0 ? (availW - totalGapX) / colCount : minCell;
  const scrollable = colCount > 0 && naturalCellW < minCell;
  const cellW = scrollable ? minCell : Math.max(minCell, naturalCellW);
  const gridWidth = colCount > 0 ? colCount * cellW + totalGapX : 0;
  const svgWidth = scrollable ? Math.ceil(x0 + gridWidth + pad) : containerWidth;
  const cellH = Math.max(20, Math.min(36, Math.round(cellW)));
  const gridHeight = rowCount > 0 ? rowCount * cellH + Math.max(0, rowCount - 1) * gap : 0;
  const y0 = pad;
  const y1 = y0 + gridHeight;
  return {
    x0,
    y0,
    y1,
    cellW,
    cellH,
    gridWidth,
    svgWidth,
    svgHeight: y1 + AXIS_BAND,
    scrollable,
  };
}
