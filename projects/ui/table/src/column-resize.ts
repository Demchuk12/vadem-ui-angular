import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { vdTexts } from '@vadem/ui/locale';
import { VdDataTable, VdTableColumn } from './data-table';
import { columnWidth, minimum } from './core/columns';

@Component({
  selector: 'vd-column-resize',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'separator',
    tabindex: '0',
    'aria-orientation': 'vertical',
    '[attr.aria-valuemin]': 'min()',
    '[attr.aria-valuenow]': 'width()',
    '[attr.aria-valuemax]': 'maximum',
    '[attr.aria-valuetext]': 'width() + " px"',
    '[attr.aria-label]': 'texts().resizeLabel(label()||key())',
    '(keydown)': 'onKey($event)',
    '(dblclick)': 'resize(null)',
    '(pointerdown)': 'start($event)',
    '(pointermove)': 'move($event)',
    '(lostpointercapture)': 'end($event)',
    '(pointercancel)': 'end($event)',
    '(pointerup)': 'end($event)',
  },
})
export class VdColumnResize {
  private readonly table = inject(VdDataTable);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly key = inject(VdTableColumn).vdTableColumn;
  private readonly column = computed(
    () => this.table.columns().find((c) => c.key === this.key()) ?? { key: this.key() },
  );
  protected readonly min = computed(() => minimum(this.column()));
  protected readonly width = computed(() => columnWidth(this.column(), this.table.columnWidths()));
  protected readonly maximum = Number.MAX_SAFE_INTEGER;
  protected readonly texts = vdTexts('table', { resizeLabel: signal(undefined) });
  protected readonly label = signal('');
  private drag?: { id: number; x: number; width: number };

  constructor() {
    afterNextRender(() => {
      const header = this.element.closest('th');
      this.label.set(
        (header?.querySelector('.vd-table__sort > span') ?? header)?.textContent?.trim() ?? '',
      );
    });
  }

  protected resize(value: number | null): void {
    const widths = new Map(this.table.columnWidths());
    if (value === null) {
      if (!widths.delete(this.key())) return;
    } else {
      const width = Math.max(this.min(), Math.round(value));
      if (width === this.width()) return;
      widths.set(this.key(), width);
    }
    this.table.columnWidths.set(widths);
  }

  private direction() {
    return this.element.matches(':dir(rtl)') ? -1 : 1;
  }

  protected onKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    switch (event.key) {
      case 'Enter':
        this.resize(null);
        break;
      case 'Home':
        this.resize(this.min());
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
        this.resize(this.width() + (event.key === 'ArrowRight' ? 8 : -8) * this.direction());
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  protected start(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0 || this.drag) return;
    try {
      this.element.setPointerCapture(event.pointerId);
    } catch {
      return;
    }
    event.preventDefault();
    this.element.focus({ preventScroll: true });
    this.drag = { id: event.pointerId, x: event.clientX, width: this.width() };
  }
  protected move(event: PointerEvent) {
    if (this.drag?.id === event.pointerId)
      this.resize(this.drag.width + (event.clientX - this.drag.x) * this.direction());
  }
  protected end(event: PointerEvent) {
    if (this.drag?.id === event.pointerId) this.drag = undefined;
  }
}
