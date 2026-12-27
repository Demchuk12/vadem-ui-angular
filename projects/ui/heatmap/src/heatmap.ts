import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  VdChartFrame,
  ɵaxisLabelWidth as vdAxisLabelWidth,
  ɵkeepInside as vdKeepInside,
  ɵlabelEvery as vdLabelEvery,
  ɵtruncateLabel as vdTruncateLabel,
  type VdChartFormat,
} from '@vadem/ui/chart';
import { vdTexts } from '@vadem/ui/locale';
import {
  vdHeatmapLayout,
  vdHeatmapMove,
  vdHeatmapRange,
  vdHeatmapStep,
  type VdHeatmapCellClick,
  type VdHeatmapPosition,
} from './core/heatmap';

const GAP = 2;
const RADIUS = 3;
const STEPS = [1, 2, 3, 4, 5] as const;

interface Cell {
  row: number;
  col: number;
  value: number | null;
  step: number | null;
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Matrix heatmap: five monotonic accent steps over the surface, outlined empty cells for null,
 * 2D keyboard navigation and a data-table twin. Spec: specs/heatmap.md
 */
@Component({
  selector: 'vd-heatmap',
  imports: [VdChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[attr.title]': 'null',
    class: 'vd-heatmap',
    '[attr.data-interactive]': 'interactive() ? "" : null',
  },
  template: `
    <vd-chart-frame
      [title]="title()"
      [description]="description()"
      [format]="format()"
      [tableLabel]="tableLabel()"
      [loading]="loading()"
      customLegend
      customTable
      (pointerLeave)="active.set(null)"
    >
      @if (range(); as bounds) {
        <div vdChartLegend class="vd-heatmap__legend" aria-hidden="true">
          <span class="vd-heatmap__bound">{{ frame().valueText(bounds[0]) }}</span>
          <span class="vd-heatmap__swatches">
            @for (step of steps; track step) {
              <span class="vd-heatmap__swatch" [attr.data-step]="step"></span>
            }
          </span>
          <span class="vd-heatmap__bound">{{ frame().valueText(bounds[1]) }}</span>
        </div>
      }

      @if (width() > 0 && rows().length > 0 && columns().length > 0) {
        <div
          class="vd-heatmap__scroll"
          [attr.data-scrollable]="layout().scrollable ? '' : null"
          (scroll)="onScroll($event)"
        >
          <svg
            class="vd-chart__svg vd-heatmap__svg"
            [attr.width]="layout().svgWidth"
            [attr.height]="layout().svgHeight"
            [attr.viewBox]="'0 0 ' + layout().svgWidth + ' ' + layout().svgHeight"
            role="group"
            [attr.aria-labelledby]="frame().titleId"
          >
            <g class="vd-chart__marks" aria-hidden="true">
              @for (cell of cells(); track cell.row + '-' + cell.col) {
                <rect
                  class="vd-heatmap__cell"
                  [attr.rx]="radius"
                  [attr.x]="cell.x"
                  [attr.y]="cell.y"
                  [attr.width]="cell.w"
                  [attr.height]="cell.h"
                  [attr.data-step]="cell.step"
                  [attr.data-empty]="cell.step === null ? '' : null"
                  [attr.data-active]="isActive(cell.row, cell.col) ? '' : null"
                />
              }
            </g>
            <g class="vd-chart__axis" aria-hidden="true">
              @for (r of rowTicks(); track r.index) {
                <text [attr.x]="r.x" [attr.y]="r.y" text-anchor="end" dominant-baseline="middle">
                  {{ r.label }}
                </text>
              }
              @for (c of colTicks(); track c.index) {
                <text [attr.x]="c.x" [attr.y]="c.y" text-anchor="middle" dominant-baseline="middle">
                  {{ c.label }}
                </text>
              }
            </g>
            <g class="vd-chart__hits">
              @for (cell of cells(); track cell.row + '-' + cell.col) {
                <rect
                  class="vd-chart__hit vd-heatmap__hit"
                  [attr.rx]="radius + 1"
                  [attr.role]="interactive() ? 'button' : 'img'"
                  [attr.data-row]="cell.row"
                  [attr.data-col]="cell.col"
                  [attr.tabindex]="
                    cell.row === focusCell().row && cell.col === focusCell().col ? 0 : -1
                  "
                  [attr.aria-label]="cellLabel(cell)"
                  [attr.x]="cell.x - 1"
                  [attr.y]="cell.y - 1"
                  [attr.width]="cell.w + 2"
                  [attr.height]="cell.h + 2"
                  (pointerenter)="active.set({ row: cell.row, col: cell.col })"
                  (focus)="onFocus(cell.row, cell.col)"
                  (blur)="onBlur($event)"
                  (keydown)="onKeydown($event, cell)"
                  (click)="onCellClick(cell)"
                />
              }
            </g>
          </svg>
        </div>
      }

      @if (activeCell(); as cell) {
        <div
          vdChartTooltip
          class="vd-chart__tooltip vd-heatmap__tooltip"
          role="presentation"
          aria-hidden="true"
          [attr.data-side]="frame().tooltipSideAt(tooltipX())"
          [style.--vd-chart-tip-x.px]="tooltipX()"
          [style.--vd-chart-tip-y.px]="cell.y"
        >
          <span class="vd-chart__tooltip-category" dir="auto">
            {{ rows()[cell.row] }}, {{ columns()[cell.col] }}
          </span>
          <span class="vd-chart__tooltip-row">
            <span
              class="vd-heatmap__swatch"
              [attr.data-step]="cell.step"
              [attr.data-empty]="cell.step === null ? '' : null"
            ></span>
            <strong class="vd-chart__tooltip-value">{{ frame().valueText(cell.value) }}</strong>
          </span>
        </div>
      }

      <table vdChartTable class="vd-chart__table">
        <thead>
          <tr>
            <th scope="col">{{ t().rowLabel }}</th>
            @for (col of columns(); track $index) {
              <th scope="col">{{ col }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track $index; let r = $index) {
            <tr>
              <th scope="row">{{ row }}</th>
              @for (col of columns(); track $index; let c = $index) {
                <td>{{ frame().valueText(values()[r]?.[c] ?? null) }}</td>
              }
            </tr>
          }
        </tbody>
      </table>
    </vd-chart-frame>
  `,
})
export class VdHeatmap {
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly rows = input<readonly string[]>([]);
  readonly columns = input<readonly string[]>([]);
  /** Matrix values ordered rows first: `values[row][column]`. `null` renders an outlined empty cell. */
  readonly values = input<readonly (readonly (number | null)[])[]>([]);
  readonly format = input<VdChartFormat>();
  readonly loading = input(false, { transform: booleanAttribute });
  readonly tableLabel = input<string>();
  /** Opt in to clickable cells and keyboard activation (Enter / Space). */
  readonly interactive = input(false, { transform: booleanAttribute });
  readonly cellClick = output<VdHeatmapCellClick>();

  protected readonly steps = STEPS;
  protected readonly radius = RADIUS;
  protected readonly frame = viewChild.required(VdChartFrame);
  protected readonly t = vdTexts('chart', { rowLabel: signal(undefined) });
  protected readonly active = signal<VdHeatmapPosition | null>(null);
  private readonly focusPos = signal<VdHeatmapPosition>({ row: 0, col: 0 });
  private readonly scrollLeft = signal(0);

  protected readonly width = computed(() => this.frame().width());
  protected readonly focusCell = computed<VdHeatmapPosition>(() => ({
    row: Math.min(Math.max(0, this.rows().length - 1), this.focusPos().row),
    col: Math.min(Math.max(0, this.columns().length - 1), this.focusPos().col),
  }));

  protected readonly range = computed(() =>
    vdHeatmapRange(this.values(), this.rows().length, this.columns().length),
  );

  private readonly rowLabelWidth = computed(() => vdAxisLabelWidth(this.rows()) + 4);
  private readonly colLabelWidth = computed(() => vdAxisLabelWidth(this.columns()));

  protected readonly layout = computed(() =>
    vdHeatmapLayout(this.width(), this.rows().length, this.columns().length, this.rowLabelWidth()),
  );

  protected readonly cells = computed<Cell[]>(() => {
    const l = this.layout();
    const bounds = this.range();
    const values = this.values();
    const result: Cell[] = [];
    for (let r = 0; r < this.rows().length; r++) {
      const y = l.y0 + r * (l.cellH + GAP);
      for (let c = 0; c < this.columns().length; c++) {
        const raw = values[r]?.[c] ?? null;
        const value = raw !== null && Number.isFinite(raw) ? raw : null;
        const step = bounds ? vdHeatmapStep(value, bounds[0], bounds[1]) : null;
        result.push({
          row: r,
          col: c,
          value,
          step,
          x: l.x0 + c * (l.cellW + GAP),
          y,
          w: l.cellW,
          h: l.cellH,
        });
      }
    }
    return result;
  });

  protected readonly rowTicks = computed(() => {
    const l = this.layout();
    const maxPx = Math.max(0, l.x0 - 8);
    return this.rows().map((label, index) => ({
      index,
      x: l.x0 - 8,
      y: l.y0 + index * (l.cellH + GAP) + l.cellH / 2,
      label: vdTruncateLabel(label, maxPx),
    }));
  });

  protected readonly colTicks = computed(() => {
    const l = this.layout();
    const cols = this.columns();
    const every = vdLabelEvery(cols.length, this.colLabelWidth(), l.gridWidth);
    const y = l.y1 + 13;
    return cols
      .map((label, index) => ({
        index,
        x: vdKeepInside(l.x0 + index * (l.cellW + GAP) + l.cellW / 2, label, l.svgWidth),
        y,
        label,
      }))
      .filter((c) => c.index % every === 0);
  });

  protected readonly activeCell = computed(() => {
    const pos = this.active();
    if (!pos) return null;
    return this.cells().find((c) => c.row === pos.row && c.col === pos.col) ?? null;
  });

  protected readonly tooltipX = computed(() => {
    const cell = this.activeCell();
    if (!cell) return 0;
    const offset = this.layout().scrollable ? this.scrollLeft() : 0;
    return Math.max(0, Math.min(this.width(), cell.x + cell.w / 2 - offset));
  });

  protected isActive(row: number, col: number): boolean {
    const a = this.active();
    return a !== null && a.row === row && a.col === col;
  }

  protected cellLabel(cell: Cell): string {
    return `${this.rows()[cell.row]}, ${this.columns()[cell.col]}: ${this.frame().valueText(cell.value)}`;
  }

  protected onScroll(event: Event): void {
    this.scrollLeft.set((event.currentTarget as HTMLElement).scrollLeft);
  }

  protected onFocus(row: number, col: number): void {
    this.focusPos.set({ row, col });
    this.active.set({ row, col });
  }

  protected onBlur(event: FocusEvent): void {
    const next = event.relatedTarget as Element | null;
    if (!next?.closest('.vd-chart__hits')) this.active.set(null);
  }

  protected onCellClick(cell: Cell): void {
    if (!this.interactive()) return;
    this.active.set({ row: cell.row, col: cell.col });
    this.cellClick.emit({ row: cell.row, column: cell.col, value: cell.value });
  }

  protected onKeydown(event: KeyboardEvent, cell: Cell): void {
    if (this.interactive() && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      this.cellClick.emit({ row: cell.row, column: cell.col, value: cell.value });
      return;
    }
    const next = vdHeatmapMove(
      event.key,
      event.ctrlKey,
      cell.row,
      cell.col,
      this.rows().length,
      this.columns().length,
    );
    if (!next) return;
    event.preventDefault();
    this.focusPos.set(next);
    const hits = (event.currentTarget as Element).parentElement;
    const target = hits?.querySelector(
      `[data-row="${next.row}"][data-col="${next.col}"]`,
    ) as SVGElement | null;
    target?.focus();
    target?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }
}
