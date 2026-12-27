import {
  Directive,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { VD_LOCALE } from '@vadem/ui/locale';
import {
  vdAxisLabelWidth,
  vdKeepInside,
  vdLabelEvery,
  vdLinearScale,
  vdNearestIndex,
  vdNiceTicks,
  vdTruncateLabel,
  type VdChartPointClick,
  type VdChartSeries,
} from './core/chart-math';
import { VdChartFrame, type VdChartFormat, seriesSlot } from './chart-frame';

/**
 * Inputs, value scale and keyboard/pointer exploration shared by bar and line charts.
 * Rendering stays in each chart's template.
 */
@Directive()
export abstract class VdChartBase {
  readonly title = input.required<string>();
  readonly description = input<string>();
  /** Category labels (x for columns and lines, y for horizontal bars). */
  readonly categories = input<readonly string[]>([]);
  readonly series = input<readonly VdChartSeries[]>([]);
  /** Plot height in pixels, including the category axis band. */
  readonly height = input(240, { transform: numberAttribute });
  /** Full value text for tooltips, labels and the table. Defaults to Intl in the locale. */
  readonly format = input<VdChartFormat>();
  /** Short value text for axis ticks. Defaults to compact Intl notation. */
  readonly axisFormat = input<VdChartFormat>();
  readonly categoryLabel = input<string>();
  /**
   * Refetching: keep the previous render, muted and `aria-busy`, so the table view, focus and
   * layout survive (dataviz: refetch keeps the frame, no skeleton).
   */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Opt in to clickable categories and keyboard activation (Enter / Space). */
  readonly interactive = input(false, { transform: booleanAttribute });
  readonly pointClick = output<VdChartPointClick>();

  protected readonly frame = viewChild.required(VdChartFrame);
  /** Highlighted category (pointer or keyboard), -1 when none. */
  protected readonly active = signal(-1);
  /** Roving tab stop among category hit targets. */
  protected readonly focusIndex = signal(0);

  protected readonly count = computed(() => this.categories().length);
  protected readonly width = computed(() => this.frame().width());

  protected abstract readonly stackedValues: () => boolean;
  protected abstract extentOf(): readonly [number, number];
  /** Whether the value axis must reach zero. Bars always do; lines may opt out. */
  protected includesZero(): boolean {
    return true;
  }

  protected readonly ticks = computed(() => {
    const [min, max] = this.extentOf();
    return vdNiceTicks(min, max, Math.max(2, Math.round(this.height() / 60)), this.includesZero());
  });

  private readonly compact = computed(
    () =>
      new Intl.NumberFormat(this.localeCode(), { notation: 'compact', maximumFractionDigits: 1 }),
  );
  private readonly locale = inject(VD_LOCALE);
  protected localeCode(): string {
    return this.locale.code;
  }

  protected tickText(value: number): string {
    return (this.axisFormat() ?? ((v: number) => this.compact().format(v)))(value);
  }

  /** Room for the widest tick label. */
  protected readonly tickWidth = computed(() =>
    vdAxisLabelWidth(this.ticks().map((t) => this.tickText(t))),
  );
  protected readonly categoryWidth = computed(() => vdAxisLabelWidth(this.categories()));

  protected valueScale(range: readonly [number, number]) {
    const ticks = this.ticks();
    return vdLinearScale([ticks[0], ticks[ticks.length - 1]], range);
  }

  protected slot(index: number): string {
    return seriesSlot(index, this.series().length);
  }

  /** Range labels at a category; charts without ranges have none. */
  protected noteAt(_index: number): string | null {
    return null;
  }

  /** "Пн: Запити 4 200, Помилки 12" - the accessible name of one category. */
  protected pointLabel(index: number): string {
    const values = this.series()
      .map((s) => `${s.name} ${this.frame().valueText(s.values[index])}`)
      .join(', ');
    const note = this.noteAt(index);
    return `${this.categories()[index]}: ${values}${note ? `; ${note}` : ''}`;
  }

  /** Centre of a label near `x`, moved inwards just enough to stay inside the chart. */
  protected keepInside(x: number, text: string): number {
    return vdKeepInside(x, text, this.width());
  }

  /** Trim an axis label to fit `maxPx` so long categories never spill outside the SVG box. */
  protected truncateLabel(text: string, maxPx: number): string {
    return vdTruncateLabel(text, maxPx);
  }

  /** Every `k`-th category label so labels never overlap. */
  protected labelEvery(available: number): number {
    return vdLabelEvery(this.count(), this.categoryWidth(), available);
  }

  /** Series whose mark lies at a plot position, or null. */
  protected abstract seriesAt(x: number, y: number, index: number): number | null;

  protected onHitClick(event: MouseEvent, index: number): void {
    if (!this.interactive()) return;
    this.active.set(index);
    const rect = (event.currentTarget as SVGElement).ownerSVGElement!.getBoundingClientRect();
    this.emitPoint(
      index,
      this.seriesAt(event.clientX - rect.left, event.clientY - rect.top, index),
    );
  }

  private emitPoint(categoryIndex: number, seriesIndex: number | null): void {
    this.pointClick.emit({
      categoryIndex,
      seriesIndex,
      category: this.categories()[categoryIndex],
    });
  }

  protected pointerAt(position: number, range: readonly [number, number]): void {
    this.active.set(vdNearestIndex(position, this.count(), range));
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    if (this.interactive() && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      this.emitPoint(index, null);
      return;
    }
    const last = this.count() - 1;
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
    const hits = (event.currentTarget as Element).parentElement;
    (hits?.querySelector(`[data-index="${target}"]`) as SVGElement | null)?.focus();
  }

  protected onFocus(index: number): void {
    this.focusIndex.set(index);
    this.active.set(index);
  }

  protected onBlur(event: FocusEvent): void {
    const next = event.relatedTarget as Element | null;
    if (!next?.closest('.vd-chart__hits')) this.active.set(-1);
  }
}
