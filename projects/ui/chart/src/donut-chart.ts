import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { vdUniqueId } from '@vadem/ui/field';
import { VD_LOCALE, vdTexts } from '@vadem/ui/locale';
import { vdArcPath, vdDonutAngles, vdDonutSlices, type VdChartPointClick } from './core/chart-math';
import { seriesSlot, type VdChartFormat } from './chart-frame';

/** Drawing box 100×100; the ring scales with `--vd-donut-size`. */
const C = 50;
const OUTER = 50;
const INNER = 35;
/** How far the highlighted slice moves out from the ring. */
const POP = 3;
/** Room between the ring and its tooltip, in ring units. */
const TIP_GAP = 3;
/** How long the ring takes to fill and the total to count up, in ms (matches the CSS). */
const SWEEP = 1100;

/** Ease in and out: the sweep and the count start soft, run, and settle together. */
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Part-to-whole as a ring with the total in its centre and a list of every part with its value
 * and share. The list carries the data (exact numbers, read in order); the ring only shows
 * proportions and is hidden from assistive technology. Spec: specs/chart.md
 */
@Component({
  selector: 'vd-donut-chart',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    // The `title` input would otherwise also stay as a native tooltip on the host.
    '[attr.title]': 'null',
    class: 'vd-chart vd-donut-chart',
    '[attr.data-interactive]': 'interactive() ? "" : null',
  },
  template: `
    <figure
      class="vd-chart__figure"
      [attr.aria-labelledby]="titleId"
      [attr.aria-busy]="loading() || null"
      [attr.data-loading]="loading() ? '' : null"
    >
      <figcaption class="vd-chart__head">
        <span class="vd-chart__title" [id]="titleId">{{ title() }}</span>
        @if (description()) {
          <span class="vd-chart__description">{{ description() }}</span>
        }
      </figcaption>

      <div class="vd-donut">
        <div class="vd-donut__ring" (pointerleave)="active.set(-1)">
          <svg class="vd-donut__svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
            <path class="vd-donut__track" [attr.d]="track" />
            <!-- A thick circle stroke from 12 o'clock is the mask that sweeps the ring in. It
                 covers the popped-out slice too (radius 60 > 50 · 1.05 + 3). -->
            <mask [id]="maskId" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
              <circle
                class="vd-donut__sweep"
                cx="50"
                cy="50"
                r="30"
                fill="none"
                stroke="#fff"
                stroke-width="60"
                pathLength="1"
                transform="rotate(-90 50 50)"
              />
            </mask>
            <g class="vd-donut__marks" [attr.mask]="'url(#' + maskId + ')'">
              @for (arc of arcs(); track $index) {
                <path
                  class="vd-donut__slice"
                  vector-effect="non-scaling-stroke"
                  [attr.d]="arc.d"
                  [attr.data-series]="arc.slot"
                  [style.--vd-chart-series]="color($index)"
                  [attr.data-active]="active() === $index ? '' : null"
                  [attr.data-muted]="active() >= 0 && active() !== $index ? '' : null"
                  [attr.data-interactive]="isSliceInteractive($index) ? '' : null"
                  [style.--vd-donut-dx.px]="arc.dx"
                  [style.--vd-donut-dy.px]="arc.dy"
                  (pointerenter)="active.set($index)"
                  (click)="onSliceClick($index)"
                />
              }
            </g>
          </svg>
          <p class="vd-donut__center">
            <span class="vd-donut__center-label">{{ t().totalLabel }}</span>
            <!-- The counting figure is for the eye; the exact total is read once. -->
            <span class="vd-donut__center-value" aria-hidden="true">{{ valueText(shown()) }}</span>
            <span class="vd-visually-hidden">{{ valueText(total()) }}</span>
          </p>
          @if (tip(); as tip) {
            <div
              #tooltip
              class="vd-chart__tooltip vd-donut__tooltip"
              role="presentation"
              aria-hidden="true"
              [style.--vd-chart-tip-x.%]="tip.x"
              [style.--vd-chart-tip-y.%]="tip.y"
              [style.--vd-donut-tip-sin]="tip.sin"
              [style.--vd-donut-tip-cos]="tip.cos"
            >
              <span class="vd-chart__tooltip-row">
                <span
                  class="vd-chart__key"
                  [attr.data-series]="slot(active())"
                  [style.--vd-chart-series]="color(active())"
                ></span>
                <span class="vd-chart__tooltip-category" dir="auto">{{ tip.slice.label }}</span>
              </span>
              <span class="vd-donut__tooltip-figures">
                <strong class="vd-chart__tooltip-value">{{ valueText(tip.slice.value) }}</strong>
                <span class="vd-chart__tooltip-name">{{ shareText(tip.slice.share) }}</span>
              </span>
            </div>
          }
        </div>

        @if (slices().length > 0) {
          <ul class="vd-donut__list" role="list">
            @for (s of slices(); track $index; let i = $index) {
              <li
                class="vd-donut__item"
                [style.--vd-donut-i]="i"
                [attr.data-active]="active() === i ? '' : null"
                (pointerenter)="active.set(i)"
                (pointerleave)="active.set(-1)"
              >
                @if (isSliceInteractive(i)) {
                  <button
                    type="button"
                    class="vd-donut__button"
                    (focus)="active.set(i)"
                    (blur)="onRowBlur($event)"
                    (click)="onSliceClick(i)"
                  >
                    <ng-container [ngTemplateOutlet]="row" />
                  </button>
                } @else {
                  <ng-container [ngTemplateOutlet]="row" />
                }
                <ng-template #row>
                  <span
                    class="vd-chart__key"
                    aria-hidden="true"
                    [attr.data-series]="slot(i)"
                    [style.--vd-chart-series]="color(i)"
                  ></span>
                  <span class="vd-donut__name" dir="auto">{{ s.label }}</span>
                  <span class="vd-visually-hidden">: </span>
                  <span class="vd-donut__value">{{ valueText(s.value) }}</span>
                  <span class="vd-visually-hidden">, </span>
                  <span class="vd-donut__share">{{ shareText(s.share) }}</span>
                </ng-template>
              </li>
            }
          </ul>
        }
      </div>
    </figure>
  `,
})
export class VdDonutChart {
  readonly title = input.required<string>();
  readonly description = input<string>();
  /** Part names; parallel to `values`. */
  readonly categories = input<readonly string[]>([]);
  /** Part sizes. Zero, negative and missing values are left out. */
  readonly values = input<readonly (number | null)[]>([]);
  /**
   * CSS colors the parts already have elsewhere in the application, parallel to `categories`.
   * A part without one takes its palette slot; the merged remainder always stays neutral.
   */
  readonly colors = input<readonly (string | null)[]>([]);
  /** Most slices drawn (2..8); past it the smallest parts merge into one "Other" slice. */
  readonly maxSlices = input(6, { transform: numberAttribute });
  /** Value text for the centre and the list. Defaults to Intl in the locale. */
  readonly format = input<VdChartFormat>();
  readonly totalLabel = input<string>();
  readonly otherLabel = input<string>();
  readonly loading = input(false, { transform: booleanAttribute });
  /** Opt in to clickable slices and native buttons in the list (excluding the merged remainder). */
  readonly interactive = input(false, { transform: booleanAttribute });
  readonly pointClick = output<VdChartPointClick>();

  protected readonly t = vdTexts('chart', {
    totalLabel: this.totalLabel,
    otherLabel: this.otherLabel,
  });
  private readonly locale = inject(VD_LOCALE);
  protected readonly titleId = vdUniqueId('vd-chart-title');
  protected readonly maskId = vdUniqueId('vd-donut-sweep');
  protected readonly track = vdArcPath(C, C, OUTER, INNER, 0, 2 * Math.PI);
  /** Highlighted part (pointer over its slice or row), -1 when none. */
  protected readonly active = signal(-1);

  protected readonly slices = computed(() =>
    vdDonutSlices(
      this.categories(),
      this.values(),
      Math.min(8, Math.max(2, this.maxSlices())),
      this.t().otherLabel,
    ),
  );
  protected readonly total = computed(() => this.slices().reduce((sum, s) => sum + s.value, 0));
  /** The set of parts by name; when it changes, the ring and the list are drawn again. */
  protected readonly shape = computed(() =>
    this.slices()
      .map((s) => s.label)
      .join('\u0000'),
  );
  /** The total as shown in the centre: it counts from the last figure to the new one. */
  protected readonly shown = signal(0);
  protected readonly arcs = computed(() => {
    const slices = this.slices();
    return vdDonutAngles(slices.map((s) => s.share)).map(([start, end], i) => {
      const mid = (start + end) / 2;
      // A full ring has no direction to move out in; it only grows.
      const pop = slices.length > 1 ? POP : 0;
      return {
        d: vdArcPath(C, C, OUTER, INNER, start, end),
        slot: this.slot(i),
        mid,
        dx: Math.round(Math.sin(mid) * pop * 100) / 100,
        dy: Math.round(-Math.cos(mid) * pop * 100) / 100,
      };
    });
  });

  /**
   * Tooltip of the highlighted part, anchored just outside the ring at the middle of its slice
   * (percent of the ring box). It opens away from the ring in that direction, so it never covers
   * the ring or its total.
   */
  protected readonly tip = computed(() => {
    const slice = this.slices()[this.active()];
    const arc = this.arcs()[this.active()];
    if (!slice || !arc) return null;
    const radius = OUTER + POP + TIP_GAP;
    const sin = Math.round(Math.sin(arc.mid) * 1000) / 1000;
    const cos = Math.round(Math.cos(arc.mid) * 1000) / 1000;
    return { slice, x: C + sin * radius, y: C - cos * radius, sin, cos };
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly tooltip = viewChild<ElementRef<HTMLElement>>('tooltip');

  constructor() {
    this.replayOnNewParts();
    // Keep the tooltip inside the chart: a slice at 3 or 9 o'clock would push it past the edge of
    // a narrow card. The shift is measured without itself, so it never accumulates.
    afterRenderEffect({
      earlyRead: () => {
        this.tip();
        const tooltip = this.tooltip()?.nativeElement;
        if (!tooltip) return null;
        const current = parseFloat(tooltip.style.getPropertyValue('--vd-donut-tip-shift')) || 0;
        const box = this.host.nativeElement.getBoundingClientRect();
        const tip = tooltip.getBoundingClientRect();
        const left = tip.left - current;
        const right = tip.right - current;
        const shift = left < box.left ? box.left - left : right > box.right ? box.right - right : 0;
        return { tooltip, shift: Math.round(shift) };
      },
      write: (measured) => {
        const value = measured();
        value?.tooltip.style.setProperty('--vd-donut-tip-shift', `${value.shift}px`);
      },
    });
  }

  /**
   * A new set of parts replays the entrance: the CSS animations of the sweep, the ring and the
   * list restart, and the centre counts up from zero. New values for the same parts only count
   * from the last figure. Without motion the figure is set at once.
   */
  private replayOnNewParts(): void {
    let shape: string | null = null;
    const still = () =>
      typeof matchMedia !== 'function' ||
      typeof requestAnimationFrame !== 'function' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches;

    effect((onCleanup) => {
      const to = this.total();
      const next = this.shape();
      const fresh = next !== shape;
      shape = next;
      const from = fresh ? 0 : untracked(this.shown);
      if (still() || from === to) {
        this.shown.set(to);
        return;
      }
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / SWEEP);
        // Whole numbers on the way: a running figure with changing decimals only flickers.
        this.shown.set(t < 1 ? Math.round(from + (to - from) * easeInOut(t)) : to);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      this.shown.set(from);
      let frame = requestAnimationFrame(step);
      onCleanup(() => cancelAnimationFrame(frame));
    });

    // The first appearance runs on its own; later sets restart the animations already in place.
    let drawn: string | null = null;
    afterRenderEffect(() => {
      const next = this.shape();
      const first = drawn === null;
      if (next === drawn) return;
      drawn = next;
      if (first) return;
      const root = this.host.nativeElement;
      for (const el of root.querySelectorAll(
        '.vd-donut__sweep, .vd-donut__marks, .vd-donut__item',
      )) {
        for (const animation of el.getAnimations?.() ?? []) {
          animation.cancel();
          animation.play();
        }
      }
    });
  }

  private readonly numberFormat = computed(() => new Intl.NumberFormat(this.locale.code));
  private readonly percentFormat = computed(
    () => new Intl.NumberFormat(this.locale.code, { style: 'percent', maximumFractionDigits: 0 }),
  );

  protected isSliceInteractive(index: number): boolean {
    const slice = this.slices()[index];
    return this.interactive() && !!slice && !slice.rest;
  }

  protected onSliceClick(index: number): void {
    if (!this.interactive()) return;
    const slice = this.slices()[index];
    if (!slice) return;
    this.active.set(index);
    if (slice.rest || slice.index < 0) return;
    this.pointClick.emit({
      categoryIndex: slice.index,
      seriesIndex: null,
      category: slice.label,
    });
  }

  protected onRowBlur(event: FocusEvent): void {
    const next = event.relatedTarget as Element | null;
    if (!next?.closest('.vd-donut__list')) this.active.set(-1);
  }

  protected color(index: number): string | null {
    const slice = this.slices()[index];
    return slice ? (this.colors()[slice.index] ?? null) : null;
  }

  protected slot(index: number): string {
    const slices = this.slices();
    return slices[index]?.rest ? 'rest' : seriesSlot(index, slices.length);
  }

  protected valueText(value: number): string {
    return (this.format() ?? ((v: number) => this.numberFormat().format(v)))(value);
  }

  /** Whole percents; a sliver that would round to 0 reads "<1 %", not "0 %". */
  protected shareText(share: number): string {
    return share > 0 && share < 0.005
      ? `<${this.percentFormat().format(0.01)}`
      : this.percentFormat().format(share);
  }
}
