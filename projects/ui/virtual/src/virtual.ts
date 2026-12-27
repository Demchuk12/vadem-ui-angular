import {
  afterNextRender,
  afterRenderEffect,
  computed,
  contentChild,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { revealRow, virtualRange } from './core/range';

const rowSelector = '[data-vd-virtual-row]';

@Directive({
  selector: '[vdVirtualRow]',
  host: {
    '[attr.data-vd-virtual-row]': 'vdVirtualRow()',
    '[attr.aria-rowindex]': 'tableRow ? vdVirtualRow() + 2 : null',
  },
})
export class VdVirtualRow {
  readonly vdVirtualRow = input.required<number>();
  protected readonly tableRow =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.localName === 'tr';
}

function rowIndex(target: Element | null): number | undefined {
  const value = target?.closest(rowSelector)?.getAttribute('data-vd-virtual-row');
  return value == null ? undefined : Number(value);
}

// Only inspect preceding content on a reveal request, never on the scroll path.
function stickyInset(host: HTMLElement, row: HTMLElement): number {
  let inset = 0;
  const view = host.ownerDocument.defaultView!;
  function inspect(element: Element) {
    const style = view.getComputedStyle(element);
    if (style.position === 'sticky' && style.top !== 'auto') {
      inset = Math.max(inset, parseFloat(style.top) + element.getBoundingClientRect().height);
    }
  }
  for (let node: Element | null = row; node && node !== host; node = node.parentElement) {
    for (
      let sibling = node.previousElementSibling;
      sibling;
      sibling = sibling.previousElementSibling
    ) {
      inspect(sibling);
      sibling.querySelectorAll('*').forEach(inspect);
    }
  }
  return inset;
}

@Directive({
  selector: '[vdVirtual]',
  exportAs: 'vdVirtual',
  host: { tabindex: '0', '[style.overflow-anchor]': '"none"', '(focusin)': 'onFocus($event)' },
})
export class VdVirtual {
  readonly vdVirtual = input.required<number>();
  readonly vdVirtualRowHeight = input.required<number>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly first = contentChild(VdVirtualRow, { read: ElementRef });
  private readonly measured = signal<ReturnType<typeof virtualRange> | null>(null);
  private readonly range = computed(() => {
    const count = this.vdVirtual();
    const current = this.measured();
    if (!current) return virtualRange(count, this.vdVirtualRowHeight());
    // Filtering can invalidate the slice before the browser clamps scrollTop.
    if (current.end > count) return virtualRange(count, this.height, this.viewport, Infinity);
    return current;
  });
  readonly start = computed(() => this.range().start);
  readonly end = computed(() => this.range().end);
  readonly before = computed(() => this.range().before);
  readonly after = computed(() => this.range().after);

  private height = 0;
  private viewport = 0;
  private frame: number | undefined;
  private target: number | undefined;
  private focusScroll: number | undefined;
  private correction: number | undefined;

  constructor() {
    const destroy = inject(DestroyRef);
    let observer: ResizeObserver | undefined;
    afterNextRender(() => {
      this.host.addEventListener('scroll', this.schedule, { passive: true });
    });
    destroy.onDestroy(() => {
      observer?.disconnect();
      this.host.removeEventListener('scroll', this.schedule);
      if (this.frame !== undefined)
        this.host.ownerDocument.defaultView?.cancelAnimationFrame(this.frame);
    });
    afterRenderEffect((cleanup) => {
      if (!observer) {
        observer = new ResizeObserver(this.schedule);
        observer.observe(this.host);
      }
      const row = this.first()?.nativeElement;
      if (row) {
        observer.observe(row, { box: 'border-box' });
        cleanup(() => observer?.unobserve(row));
      }
    });
    afterRenderEffect(() => {
      this.vdVirtual();
      this.vdVirtualRowHeight();
      // Measure before the first paint: a later correction would cancel a native smooth scroll.
      if (!this.height && this.host.clientHeight) untracked(() => this.update());
      else this.schedule();
    });
    afterRenderEffect({
      write: () => {
        this.measured();
        if (this.correction !== undefined) {
          this.host.scrollTop = this.correction;
          this.correction = undefined;
        }
      },
    });
  }

  scrollToIndex(index: number): void {
    this.focusScroll = undefined;
    this.target = index;
    this.schedule();
  }

  protected onFocus(event: FocusEvent): void {
    const target = event.target as Element;
    const index = rowIndex(target);
    // Scrolling between pointer down and up would move the control away from the click.
    if (index !== undefined && target.matches(':focus-visible')) {
      this.scrollToIndex(index);
      this.focusScroll = this.host.scrollTop;
    }
  }

  private readonly schedule = () => {
    if (this.frame !== undefined) return;
    this.frame = this.host.ownerDocument.defaultView?.requestAnimationFrame(() => {
      this.frame = undefined;
      this.update();
    });
  };

  private update(): void {
    const host = this.host;
    const count = this.vdVirtual();
    const viewport = host.clientHeight;
    const row: HTMLElement | undefined = this.first()?.nativeElement;
    const rect = row?.getBoundingClientRect();
    const known = this.height || this.vdVirtualRowHeight();
    // Layout rounding varies by position; correcting it would cancel a native smooth scroll.
    const height = rect?.height && Math.abs(rect.height - known) > 0.05 ? rect.height : known;
    const scroll = host.scrollTop;
    const origin = rect
      ? rect.top - host.getBoundingClientRect().top - host.clientTop + scroll - this.before()
      : 0;
    let top = scroll;
    if (this.focusScroll !== undefined && this.focusScroll !== scroll) this.target = undefined;
    if (this.target !== undefined && row && viewport) {
      const index = Math.min(count - 1, Math.max(0, Math.trunc(this.target)));
      top = revealRow(index, height, origin, stickyInset(host, row), viewport, scroll);
      this.target = undefined;
    } else if (known !== height && scroll > origin) {
      top = origin + ((scroll - origin) * height) / known;
    }
    if (!count) this.target = undefined;
    this.height = height;
    this.viewport = viewport;
    const next = virtualRange(count, height, viewport, top - origin);
    const current = this.measured() ?? this.range();
    const changed =
      next.start !== current.start ||
      next.end !== current.end ||
      next.before !== current.before ||
      next.after !== current.after;
    if (top !== scroll) {
      // A growing spacer must exist before the browser can accept the new offset.
      if (changed && known !== height) this.correction = top;
      else host.scrollTop = top;
    }
    if (!changed) return;
    const active = host.ownerDocument.activeElement;
    const index = host.contains(active) ? rowIndex(active) : undefined;
    if (index !== undefined && (index < next.start || index >= next.end))
      host.focus({ preventScroll: true });
    this.measured.set(next);
  }
}
