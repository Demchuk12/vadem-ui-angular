import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { VdIcon } from '@vadem/ui/icon';
import { ɵvirtualRange } from '@vadem/ui/virtual';
import type { OptionRow } from './core/items';
import { VD_LISTBOX } from './listbox-host';

export function itemWindow(
  count: number,
  height: number,
  viewport: number,
  offset: number,
  active: number,
) {
  const { start, end } = height
    ? ɵvirtualRange(count, height, viewport, offset)
    : { start: 0, end: Math.min(count, 12) };
  const indices = Array.from({ length: end - start }, (_, i) => start + i);
  if (active >= 0 && active < start) indices.unshift(active);
  if (active >= end && active < count) indices.push(active);
  return {
    slots: indices.map((index, i) => ({
      index,
      gap: (index - (indices[i - 1] ?? -1) - 1) * height,
    })),
    after: (count - (indices.at(-1) ?? -1) - 1) * height,
  };
}

@Component({
  selector: 'vd-item-window',
  imports: [VdIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    @for (slot of range().slots; track slot.index) {
      @if (slot.gap) {
        <div aria-hidden="true" role="presentation" [style.height.px]="slot.gap"></div>
      }
      @let row = rows()[slot.index];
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
        [attr.aria-posinset]="slot.index + 1"
        [attr.data-active]="active() === row.id ? '' : null"
        (mousedown)="$event.preventDefault()"
        (pointermove)="host.hover(row)"
        (click)="host.choose(row)"
      >
        <span class="vd-option__label" [title]="row.textLabel()">{{ row.textLabel() }}</span>
        <vd-icon name="check" class="vd-option__check" />
      </button>
    }
    @if (range().after) {
      <div aria-hidden="true" role="presentation" [style.height.px]="range().after"></div>
    }
  `,
})
export class VdItemWindow {
  readonly rows = input.required<readonly OptionRow<unknown>[]>();
  readonly active = input.required<string | null>();
  protected readonly host = inject(VD_LISTBOX);
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly first = viewChild<ElementRef<HTMLElement>>('option');
  private readonly height = signal(0);
  private readonly viewport = signal(0);
  private readonly offset = signal(0);
  private readonly activeIndex = computed(() => {
    const id = this.active();
    return this.rows().findIndex((row) => row.id === id);
  });
  protected readonly range = computed(() =>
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
    afterRenderEffect(() => {
      const id = this.active();
      this.rows();
      if (!this.height() || !id) return;
      this.element
        .parentElement!.querySelector<HTMLElement>('[id="' + id + '"]')
        ?.scrollIntoView({ block: 'nearest' });
      readScroll();
    });
    afterRenderEffect((cleanup) => {
      const row = this.first()?.nativeElement;
      if (!row) return;
      const list = this.element.parentElement!;
      const measure = () => {
        this.height.set(row.getBoundingClientRect().height);
        this.viewport.set(list.clientHeight);
        readScroll();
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
