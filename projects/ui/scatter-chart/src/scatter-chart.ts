import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  VdChartFrame,
  ɵseriesSlot as seriesSlot,
  ɵaxisLabelWidth as vdAxisLabelWidth,
  ɵkeepInside as vdKeepInside,
  ɵlabelEvery as vdLabelEvery,
  ɵlinearScale as vdLinearScale,
  ɵniceTicks as vdNiceTicks,
  type VdChartFormat,
} from '@vadem/ui/chart';
import { VD_LOCALE, vdTexts } from '@vadem/ui/locale';
import {
  vdNearestScatterPoint,
  vdScatterExtent,
  vdScatterMarkerPath,
  vdScatterOrder,
  vdScatterShape,
  type VdScatterOrderedPoint,
  type VdScatterPointClick,
  type VdScatterSeries,
  type VdScatterShape,
} from './core/scatter';

const PAD = 12;
const AXIS_BAND = 22;
const AXIS_TITLE_BAND = 16;
const Y_TITLE_BAND = 18;
const HIT_RADIUS = 24;

interface RenderedPoint extends VdScatterOrderedPoint {
  cx: number;
  cy: number;
  d: string;
  shape: VdScatterShape;
}

/**
 * Scatter plot on two linear axes with distinct palette slots and marker shapes per series.
 * Intended for up to 500 points. Spec: specs/scatter-chart.md
 */
@Component({
  selector: 'vd-scatter-chart',
  imports: [VdChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[attr.title]': 'null',
    class: 'vd-scatter-chart',
    '[attr.data-interactive]': 'interactive() ? "" : null',
  },
  template: `
    <vd-chart-frame
      [title]="title()"
      [description]="description()"
      [tableLabel]="tableLabel()"
      [loading]="loading()"
      customLegend
      customTable
      (pointerLeave)="active.set(-1)"
    >
      @if (series().length > 1) {
        <ul vdChartLegend class="vd-chart__legend" role="list">
          @for (s of series(); track $index) {
            <li class="vd-chart__legend-item">
              <svg
                class="vd-scatter__legend-mark"
                viewBox="0 0 12 12"
                width="12"
                height="12"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  class="vd-scatter__legend-shape"
                  [attr.d]="legendPath($index)"
                  [attr.data-series]="slot($index)"
                />
              </svg>
              {{ s.name }}
            </li>
          }
        </ul>
      }

      @if (width() > 0) {
        <svg
          class="vd-chart__svg vd-scatter__svg"
          [attr.width]="width()"
          [attr.height]="height()"
          [attr.viewBox]="'0 0 ' + width() + ' ' + height()"
          role="group"
          [attr.aria-labelledby]="frame().titleId"
          [attr.data-active]="active() >= 0 ? '' : null"
          (pointermove)="onPointer($event)"
          (pointerdown)="onPointer($event)"
          (click)="onClick($event)"
          (keydown)="onKeydown($event, clampedFocus())"
        >
          <g class="vd-chart__grid" aria-hidden="true">
            @for (t of yTickMarks(); track t.value) {
              <line
                [attr.x1]="box().x0"
                [attr.x2]="box().x1"
                [attr.y1]="t.y"
                [attr.y2]="t.y"
                [attr.data-zero]="t.value === 0 ? '' : null"
              />
              <text
                [attr.x]="box().x0 - 6"
                [attr.y]="t.y"
                text-anchor="end"
                dominant-baseline="middle"
              >
                {{ yTickText(t.value) }}
              </text>
            }
            @for (t of xTickMarks(); track t.value) {
              <line
                [attr.x1]="t.x"
                [attr.x2]="t.x"
                [attr.y1]="box().y0"
                [attr.y2]="box().y1"
                [attr.data-zero]="t.value === 0 ? '' : null"
              />
            }
          </g>
          <g class="vd-chart__axis" aria-hidden="true">
            @for (t of xVisibleTicks(); track t.value) {
              <text
                [attr.x]="t.labelX"
                [attr.y]="box().y1 + 13"
                text-anchor="middle"
                dominant-baseline="middle"
              >
                {{ t.label }}
              </text>
            }
            @if (yLabel(); as label) {
              <text
                class="vd-scatter__axis-title"
                [attr.x]="box().x0"
                [attr.y]="10"
                text-anchor="start"
                dominant-baseline="middle"
              >
                {{ label }}
              </text>
            }
            @if (xLabel(); as label) {
              <text
                class="vd-scatter__axis-title"
                [attr.x]="(box().x0 + box().x1) / 2"
                [attr.y]="height() - 6"
                text-anchor="middle"
                dominant-baseline="middle"
              >
                {{ label }}
              </text>
            }
          </g>
          <g class="vd-chart__marks" aria-hidden="true">
            @for (p of rendered(); track p.seriesIndex + '-' + p.pointIndex) {
              <path
                class="vd-scatter__point"
                [attr.d]="p.d"
                [attr.data-series]="slot(p.seriesIndex)"
                [attr.data-shape]="p.shape"
                [attr.data-active]="active() === $index ? '' : null"
              />
            }
          </g>
          <g class="vd-chart__hits">
            @for (p of rendered(); track p.seriesIndex + '-' + p.pointIndex; let i = $index) {
              <circle
                class="vd-chart__hit vd-scatter__hit"
                r="10"
                [attr.cx]="p.cx"
                [attr.cy]="p.cy"
                [attr.role]="interactive() ? 'button' : 'img'"
                [attr.data-index]="i"
                [attr.tabindex]="i === clampedFocus() ? 0 : -1"
                [attr.aria-label]="pointAriaLabel(p)"
                (focus)="onFocus(i)"
                (blur)="onBlur($event)"
              />
            }
          </g>
        </svg>
      }

      @if (activePoint(); as pt) {
        <div
          vdChartTooltip
          class="vd-chart__tooltip vd-scatter__tooltip"
          role="presentation"
          aria-hidden="true"
          [attr.data-side]="frame().tooltipSideAt(pt.cx)"
          [style.--vd-chart-tip-x.px]="pt.cx"
          [style.--vd-chart-tip-y.px]="pt.cy"
        >
          @if (pt.label || series().length > 1) {
            <span class="vd-chart__tooltip-row">
              <svg
                class="vd-scatter__legend-mark"
                viewBox="0 0 12 12"
                width="12"
                height="12"
                aria-hidden="true"
              >
                <path
                  class="vd-scatter__legend-shape"
                  [attr.d]="legendPath(pt.seriesIndex)"
                  [attr.data-series]="slot(pt.seriesIndex)"
                />
              </svg>
              <span class="vd-chart__tooltip-category" dir="auto">
                {{ pt.label ? pt.label : series()[pt.seriesIndex].name }}
              </span>
            </span>
          }
          @if (pt.label && series().length > 1) {
            <span class="vd-chart__tooltip-name" dir="auto">
              {{ series()[pt.seriesIndex].name }}
            </span>
          }
          <span class="vd-scatter__tooltip-coords">
            <span class="vd-chart__tooltip-name" dir="auto">{{ t().xLabel }}</span>
            <strong class="vd-chart__tooltip-value">{{ formatX(pt.x) }}</strong>
          </span>
          <span class="vd-scatter__tooltip-coords">
            <span class="vd-chart__tooltip-name" dir="auto">{{ t().yLabel }}</span>
            <strong class="vd-chart__tooltip-value">{{ formatY(pt.y) }}</strong>
          </span>
        </div>
      }

      <table vdChartTable class="vd-chart__table">
        <thead>
          <tr>
            @if (series().length > 1) {
              <th scope="col">{{ t().seriesLabel }}</th>
            }
            @if (hasLabels()) {
              <th scope="col">{{ t().pointLabel }}</th>
            }
            <th scope="col">{{ t().xLabel }}</th>
            <th scope="col">{{ t().yLabel }}</th>
          </tr>
        </thead>
        <tbody>
          @for (p of ordered(); track p.seriesIndex + '-' + p.pointIndex) {
            <tr>
              @if (series().length > 1) {
                <th scope="row">{{ series()[p.seriesIndex].name }}</th>
              }
              @if (hasLabels()) {
                <td>{{ p.label ?? '—' }}</td>
              }
              <td>{{ formatX(p.x) }}</td>
              <td>{{ formatY(p.y) }}</td>
            </tr>
          }
        </tbody>
      </table>
    </vd-chart-frame>
  `,
})
export class VdScatterChart {
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly series = input<readonly VdScatterSeries[]>([]);
  readonly height = input(240, { transform: numberAttribute });
  readonly xFormat = input<VdChartFormat>();
  readonly yFormat = input<VdChartFormat>();
  readonly xLabel = input<string>();
  readonly yLabel = input<string>();
  readonly loading = input(false, { transform: booleanAttribute });
  readonly tableLabel = input<string>();
  readonly interactive = input(false, { transform: booleanAttribute });
  readonly pointClick = output<VdScatterPointClick>();

  protected readonly frame = viewChild.required(VdChartFrame);
  private readonly locale = inject(VD_LOCALE);
  protected readonly t = vdTexts('chart', {
    seriesLabel: signal(undefined),
    pointLabel: signal(undefined),
    xLabel: this.xLabel,
    yLabel: this.yLabel,
  });

  protected readonly active = signal(-1);
  private readonly focusIndex = signal(0);
  protected readonly width = computed(() => this.frame().width());

  private readonly numberFormat = computed(() => new Intl.NumberFormat(this.locale.code));
  private readonly compactFormat = computed(
    () =>
      new Intl.NumberFormat(this.locale.code, { notation: 'compact', maximumFractionDigits: 1 }),
  );

  protected readonly ordered = computed(() => vdScatterOrder(this.series()));
  protected readonly hasLabels = computed(() => this.ordered().some((p) => !!p.label));
  protected readonly clampedFocus = computed(() =>
    Math.min(Math.max(0, this.ordered().length - 1), this.focusIndex()),
  );

  private readonly extent = computed(() => vdScatterExtent(this.ordered()));
  private readonly yTicks = computed(() => {
    const [min, max] = this.extent().y;
    return vdNiceTicks(min, max, Math.max(2, Math.round(this.height() / 60)), false);
  });
  private readonly xTicks = computed(() => {
    const [min, max] = this.extent().x;
    const target = Math.max(2, Math.round(Math.max(120, this.width()) / 90));
    return vdNiceTicks(min, max, target, false);
  });

  private readonly yTickWidth = computed(() =>
    vdAxisLabelWidth(this.yTicks().map((v) => this.yTickText(v))),
  );
  private readonly xTickWidth = computed(() =>
    vdAxisLabelWidth(this.xTicks().map((v) => this.xTickText(v))),
  );

  protected readonly box = computed(() => ({
    x0: this.yTickWidth(),
    x1: Math.max(this.yTickWidth() + 1, this.width() - PAD),
    y0: this.yLabel() ? PAD + Y_TITLE_BAND : PAD,
    y1: this.height() - AXIS_BAND - (this.xLabel() ? AXIS_TITLE_BAND : 0),
  }));

  private readonly xScale = computed(() => {
    const ticks = this.xTicks();
    return vdLinearScale([ticks[0], ticks[ticks.length - 1]], [this.box().x0, this.box().x1]);
  });

  private readonly yScale = computed(() => {
    const ticks = this.yTicks();
    return vdLinearScale([ticks[0], ticks[ticks.length - 1]], [this.box().y1, this.box().y0]);
  });

  protected readonly yTickMarks = computed(() =>
    this.yTicks().map((value) => ({ value, y: this.yScale()(value) })),
  );

  protected readonly xTickMarks = computed(() =>
    this.xTicks().map((value) => ({ value, x: this.xScale()(value) })),
  );

  protected readonly xVisibleTicks = computed(() => {
    const marks = this.xTickMarks();
    const every = vdLabelEvery(marks.length, this.xTickWidth(), this.box().x1 - this.box().x0);
    return marks
      .map((m, index) => {
        const label = this.xTickText(m.value);
        return { ...m, index, label, labelX: vdKeepInside(m.x, label, this.width()) };
      })
      .filter((m) => m.index % every === 0);
  });

  protected readonly rendered = computed<RenderedPoint[]>(() => {
    const sx = this.xScale();
    const sy = this.yScale();
    return this.ordered().map((p) => {
      const cx = sx(p.x);
      const cy = sy(p.y);
      const shape = vdScatterShape(p.seriesIndex);
      return { ...p, cx, cy, shape, d: vdScatterMarkerPath(shape, cx, cy, 4) };
    });
  });

  private readonly coords = computed(() =>
    this.rendered().map((p) => [p.cx, p.cy] as readonly [number, number]),
  );

  protected readonly activePoint = computed(() => this.rendered()[this.active()] ?? null);

  protected slot(index: number): string {
    return seriesSlot(index, this.series().length);
  }

  protected legendPath(seriesIndex: number): string {
    return vdScatterMarkerPath(vdScatterShape(seriesIndex), 6, 6, 4);
  }

  protected formatX(value: number): string {
    return (this.xFormat() ?? ((v: number) => this.numberFormat().format(v)))(value);
  }

  protected formatY(value: number): string {
    return (this.yFormat() ?? ((v: number) => this.numberFormat().format(v)))(value);
  }

  protected xTickText(value: number): string {
    return (this.xFormat() ?? ((v: number) => this.compactFormat().format(v)))(value);
  }

  protected yTickText(value: number): string {
    return (this.yFormat() ?? ((v: number) => this.compactFormat().format(v)))(value);
  }

  protected pointAriaLabel(p: RenderedPoint): string {
    const seriesName = this.series()[p.seriesIndex]?.name ?? '';
    const head =
      this.series().length > 1
        ? `${seriesName}${p.label ? `, ${p.label}` : ''}: `
        : p.label
          ? `${p.label}: `
          : '';
    return `${head}${this.t().xLabel} ${this.formatX(p.x)}, ${this.t().yLabel} ${this.formatY(p.y)}`;
  }

  protected onPointer(event: PointerEvent): void {
    const pt = this.svgPoint(event, event.currentTarget as SVGSVGElement);
    this.active.set(pt ? vdNearestScatterPoint(pt[0], pt[1], this.coords(), HIT_RADIUS) : -1);
  }

  protected onClick(event: MouseEvent): void {
    const pt = this.svgPoint(event, event.currentTarget as SVGSVGElement);
    // Assistive technology may click a point without coordinates.
    const index = pt
      ? vdNearestScatterPoint(pt[0], pt[1], this.coords(), HIT_RADIUS)
      : Number((event.target as Element).getAttribute('data-index') ?? -1);
    const target = this.rendered()[index];
    if (!target) return;
    this.active.set(index);
    if (this.interactive())
      this.pointClick.emit({ seriesIndex: target.seriesIndex, pointIndex: target.pointIndex });
  }

  protected onFocus(index: number): void {
    this.focusIndex.set(index);
    this.active.set(index);
  }

  protected onBlur(event: FocusEvent): void {
    const next = event.relatedTarget as Element | null;
    if (!next?.closest('.vd-chart__hits')) this.active.set(-1);
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    if (this.interactive() && (event.key === 'Enter' || event.key === ' ')) {
      const target = this.rendered()[index];
      if (!target) return;
      event.preventDefault();
      this.pointClick.emit({ seriesIndex: target.seriesIndex, pointIndex: target.pointIndex });
      return;
    }
    const last = this.rendered().length - 1;
    const next =
      {
        ArrowRight: index + 1,
        ArrowDown: index + 1,
        ArrowLeft: index - 1,
        ArrowUp: index - 1,
        Home: 0,
        End: last,
      }[event.key] ?? null;
    if (next === null) return;
    event.preventDefault();
    const target = Math.min(last, Math.max(0, next));
    this.focusIndex.set(target);
    (
      (event.currentTarget as Element).querySelector(
        `[data-index="${target}"]`,
      ) as SVGElement | null
    )?.focus();
  }

  private svgPoint(event: MouseEvent, svg: SVGSVGElement | null): readonly [number, number] | null {
    if (!svg || (event.clientX === 0 && event.clientY === 0)) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return [
      ((event.clientX - rect.left) * this.width()) / rect.width,
      ((event.clientY - rect.top) * this.height()) / rect.height,
    ];
  }
}
