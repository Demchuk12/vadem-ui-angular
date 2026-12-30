import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { VdIcon } from '@vadem/ui/icon';
import { ɵvirtualRange } from '@vadem/ui/virtual';
import type { OptionRow } from './core/items';
import { VD_LISTBOX } from './listbox-host';

/** Rows to render: the visible ones with overscan, plus the active row wherever it is. */
export function itemWindow(
  count: number,
  height: number,
  viewport: number,
  offset: number,
  active: number,
): number[] {
  const { start, end } = height
    ? ɵvirtualRange(count, height, viewport, offset)
    : { start: 0, end: Math.min(count, 12) };
  const indices = Array.from({ length: end - start }, (_, i) => start + i);
  if (active >= 0 && active < start) indices.unshift(active);
  if (active >= end && active < count) indices.push(active);
  return indices;
}

@Component({
  selector: 'vd-item-window',
  imports: [VdIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'presentation',
    '[attr.data-measured]': 'measured() ? "" : null',
    '[style.block-size.px]': 'measured() ? rows().length * height() : null',
  },
  template: `
    @for (index of indices(); track index) {
      @let row = rows()[index];
      <button
        #option
        type="button"
        tabindex="-1"
        class="vd-option"
        role="option"
        [id]="row.id"
        [attr.aria-selected]="host.isSelected(row)"
        [attr.aria-disabled]="host.optionDisabled(row) || null"
        [attr.aria-setsize]="rows().length"
        [attr.aria-posinset]="index + 1"
        [style.inset-block-start.px]="measured() ? index * height() : null"
        [attr.data-active]="active() === row.id ? '' : null"
        (mousedown)="$event.preventDefault()"
        (pointermove)="host.hover(row)"
        (click)="host.choose(row)"
      >
        <span class="vd-option__label" [title]="row.textLabel()">{{ row.textLabel() }}</span>
        <vd-icon name="check" class="vd-option__check" />
      </button>
    }
  `,
})
export class VdItemWindow {
  readonly rows = input.required<readonly OptionRow<unknown>[]>();
  readonly active = input.required<string | null>();
  protected readonly host = inject(VD_LISTBOX);
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly first = viewChild<ElementRef<HTMLElement>>('option');
  /** Rounding differs with the scroll position; following it would move the list under the user. */
  protected readonly height = signal(0, {
    equal: (a, b) => a === b || (a > 0 && Math.abs(a - b) < 0.05),
  });
  protected readonly measured = computed(() => this.height() > 0);
  private readonly viewport = signal(0);
  private readonly offset = signal(0);
  private readonly activeIndex = computed(() => {
    const id = this.active();
    return this.rows().findIndex((row) => row.id === id);
  });
  protected readonly indices = computed(() =>
    itemWindow(
      this.rows().length,
      this.height(),
      this.viewport(),
      this.offset(),
      this.activeIndex(),
    ),
  );

  constructor() {
    const destroy = inject(DestroyRef);
    const readScroll = () => {
      const list = this.element.parentElement!;
      this.offset.set(list.scrollTop - this.element.offsetTop);
    };
    afterNextRender(() => {
      const list = this.element.parentElement!;
      list.addEventListener('scroll', readScroll);
      destroy.onDestroy(() => list.removeEventListener('scroll', readScroll));
    });
    const injector = inject(Injector);
    afterRenderEffect(() => {
      const id = this.active();
      const index = this.activeIndex();
      if (!this.measured() || !id) return;
      const height = untracked(this.height);
      const list = this.element.parentElement!;
      if (index < 0) {
        list.querySelector('[id="' + id + '"]')?.scrollIntoView({ block: 'nearest' });
        readScroll();
        return;
      }
      const margin = parseFloat(getComputedStyle(list).paddingTop) || 0;
      const top = this.element.offsetTop + index * height;
      const bottom = top + height + margin - untracked(this.viewport);
      const target = Math.max(0, Math.min(top - margin, Math.max(list.scrollTop, bottom)));
      if (target === list.scrollTop) return;
      this.offset.set(target - this.element.offsetTop);
      // Scrolling before the target rows are rendered lands elsewhere in WebKit.
      afterNextRender(() => (list.scrollTop = target), { injector });
    });
    afterRenderEffect((cleanup) => {
      const row = this.first()?.nativeElement;
      if (!row) return;
      const list = this.element.parentElement!;
      const measure = () => {
        this.height.set(row.getBoundingClientRect().height);
        this.viewport.set(list.clientHeight);
      };
      measure();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(measure);
      observer.observe(row);
      observer.observe(list);
      cleanup(() => observer.disconnect());
    });
  }
}
