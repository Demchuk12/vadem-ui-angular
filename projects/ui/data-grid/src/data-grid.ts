import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  LOCALE_ID,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { VdDatePicker } from '@vadem/ui/calendar';
import { VdField, vdUniqueId } from '@vadem/ui/field';
import { VdInput } from '@vadem/ui/input';
import { VD_LOCALE, vdLocaleEn } from '@vadem/ui/locale';
import { VdSelect } from '@vadem/ui/select';
import { ɵvirtualRange } from '@vadem/ui/virtual';
import { apply, gridValues, VdGridColumn, VdGridChange } from './core/grid';
import { Cell, clamp, move, rectangle } from './core/range';
import { parseTsv, serialize } from './core/tsv';

@Component({
  selector: 'vd-data-grid',
  imports: [VdField, VdInput, VdDatePicker, VdSelect],
  templateUrl: './data-grid.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'vd-data-grid', '[attr.data-readonly]': 'readonly() ? "" : null' },
})
export class VdDataGrid<R> {
  readonly columns = input.required<readonly VdGridColumn<R>[]>();
  readonly rows = model.required<readonly R[]>();
  readonly rowKey = input.required<keyof R & string>();
  readonly label = input.required<string>();
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly cellsChange = output<readonly VdGridChange<R>[]>();

  private readonly cd = inject(ChangeDetectorRef);
  private readonly texts = inject(VD_LOCALE).dataGrid ?? vdLocaleEn.dataGrid!;
  protected readonly values = gridValues(inject(LOCALE_ID));
  protected readonly messageId = vdUniqueId('vd-data-grid');
  protected readonly status = signal('');
  protected readonly error = signal<string | null>(null);
  protected readonly edit = signal<{ value: string | null; seed?: string } | null>(null);
  private draft = '';
  private readonly position = signal<Cell>({ r: 0, c: 0 });
  protected readonly active = computed(() =>
    clamp(this.position(), this.rows().length, this.columns().length),
  );
  private readonly anchor = signal<Cell>({ r: 0, c: 0 });
  private readonly range = computed(() =>
    rectangle(this.active(), clamp(this.anchor(), this.rows().length, this.columns().length)),
  );
  protected readonly width = computed(() =>
    this.columns().reduce((sum, col) => sum + (col.width ?? 160), 0),
  );
  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly line = viewChild<ElementRef<HTMLElement>>('line');
  protected readonly height = signal(0);
  protected readonly offset = signal(0);
  private readonly available = signal(0);
  protected readonly indices = computed(() => {
    const count = this.rows().length,
      h = this.height(),
      { r } = this.active();
    const { start, end } = h
      ? ɵvirtualRange(count, h, this.available(), this.offset())
      : { start: 0, end: Math.min(count, 12) };
    const list = Array.from({ length: end - start }, (_, i) => i + start);
    if (r < start) list.unshift(r);
    if (r >= end && r < count) list.push(r);
    return list;
  });

  constructor() {
    afterRenderEffect((cleanup) => {
      const row = this.line()?.nativeElement;
      if (!row) return;
      const box = this.viewport().nativeElement;
      const measure = () => {
        this.height.set(row.getBoundingClientRect().height);
        this.available.set(
          box.clientHeight - box.querySelector('thead')!.getBoundingClientRect().height,
        );
      };
      measure();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(measure);
      observer.observe(row);
      observer.observe(box);
      cleanup(() => observer.disconnect());
    });
  }

  protected selected(r: number, c: number) {
    const { top, left, bottom, right } = this.range();
    return r >= top && r <= bottom && c >= left && c <= right;
  }
  protected locked(col: VdGridColumn<R>) {
    return this.readonly() || col.key === this.rowKey() || !!col.readonly;
  }
  private get cell() {
    return this.viewport().nativeElement.querySelector<HTMLElement>('td[data-active]')!;
  }
  private go(to: Cell, extend = false) {
    this.error.set(null);
    this.position.set(to);
    if (!extend) this.anchor.set(to);
    this.cd.detectChanges();
    const cell = this.cell;
    cell.focus({ preventScroll: true });
    cell.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }
  private step(e: KeyboardEvent) {
    return move(
      this.active(),
      e.key,
      this.rows().length,
      this.columns().length,
      Math.max(1, Math.floor(this.available() / (this.height() || 1))),
      this.cell.matches(':dir(rtl)'),
      e.ctrlKey || e.metaKey,
      e.shiftKey,
    );
  }
  protected keydown(e: KeyboardEvent) {
    if (e.defaultPrevented) return;
    if (e.isComposing || e.key === 'Process' || e.key === 'Dead' || e.keyCode === 229) {
      this.compose();
      return;
    }
    const { key, shiftKey } = e;
    if (this.edit()) {
      const target = e.target as HTMLElement;
      if (target.closest('[popover],button[aria-haspopup="dialog"]')) return;
      if (key === 'Escape') {
        this.edit.set(null);
        this.go(this.active());
      } else if (key === 'Enter' || key === 'Tab') {
        if (this.finish()) this.go(this.step(e)!);
      } else if (e.altKey && key === 'ArrowDown' && this.cell.querySelector('vd-date-picker')) {
        this.cell.querySelector<HTMLButtonElement>('button')?.click();
      } else return;
    } else if (e.ctrlKey || e.metaKey) {
      if (key.toLowerCase() === 'a') {
        this.anchor.set({ r: this.rows().length - 1, c: this.columns().length - 1 });
        this.go({ r: 0, c: 0 }, true);
      } else if (key === 'Home' || key === 'End') this.go(this.step(e)!, shiftKey);
      else return;
    } else if (key === 'Tab') return;
    else if (key === 'Escape') this.go(this.active());
    else if (key === 'Delete' || key === 'Backspace') this.change(null, 'cleared');
    else if (key === 'Enter' || key === 'F2') this.begin();
    else if (!e.altKey && [...key].length === 1) this.begin(key);
    else {
      const next = this.step(e);
      if (!next) return;
      this.go(next, shiftKey);
    }
    e.preventDefault();
  }

  protected compose() {
    if (!this.edit() && this.columns()[this.active().c].type !== 'boolean') this.begin('');
  }
  private begin(seed?: string) {
    const { r, c } = this.active(),
      col = this.columns()[c];
    if (this.locked(col) || this.edit()) return;
    const value = this.rows()[r][col.key];
    this.anchor.set(this.active());
    this.status.set('');
    this.error.set(null);
    if (col.type === 'boolean') {
      if (seed === undefined || seed === ' ') this.change([[value ? 'FALSE' : 'TRUE']]);
      return;
    }
    this.draft =
      seed ?? (col.type === 'choice' ? String(value ?? '') : this.values.format(col, value));
    this.edit.set({
      value: value == null ? null : String(value),
      seed: col.type === 'date' ? seed : this.draft,
    });
    this.cd.detectChanges();
    const input = this.cell.querySelector('input');
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    } else {
      const button = this.cell.querySelector('button')!;
      button.addEventListener(
        'keydown',
        (event) => {
          if (event.key === 'Enter' && button.getAttribute('aria-expanded') === 'false') {
            event.stopPropagation();
            this.keydown(event);
          }
        },
        true,
      );
      button.focus();
      if (seed)
        button.dispatchEvent(
          new KeyboardEvent('keydown', { key: seed, bubbles: true, cancelable: true }),
        );
      else button.click();
    }
  }
  protected typed(event: Event) {
    this.draft = (event.target as HTMLInputElement).value;
    this.error.set(null);
  }
  protected picked(value: string | null) {
    if (!this.edit()) return;
    this.draft = value ?? '';
    this.edit.set({ value });
    this.error.set(null);
  }
  private finish(leaving = false) {
    if (!this.edit()) return true;
    if (!this.change([[this.draft]]) && !leaving) return false;
    this.edit.set(null);
    this.error.set(null);
    return true;
  }
  protected leave(event: FocusEvent) {
    const field = event.currentTarget as HTMLElement;
    if (field.contains(event.relatedTarget as Node | null)) return;
    if (!event.relatedTarget && field.querySelector('[popover]:popover-open')) return;
    this.finish(true);
  }
  private change(block: string[][] | null, action?: 'pasted' | 'cleared') {
    if (this.readonly() && !action) return false;
    const result = apply(
      this.rows(),
      this.columns(),
      this.rowKey(),
      this.active(),
      action ? this.anchor() : this.active(),
      block,
      this.values.parse,
      this.texts,
      this.readonly(),
    );
    if (result.changes.length) {
      this.rows.set(result.rows);
      this.cellsChange.emit(result.changes);
    }
    if (action) this.announce(action, result.accepted, result.skipped);
    else this.error.set(result.error);
    return !result.skipped;
  }
  private announce(action: 'copied' | 'cleared' | 'pasted', count: number, skipped = 0) {
    this.error.set(null);
    const t = this.texts;
    this.status.set(
      t[action] +
        ': ' +
        t.cells(count) +
        (skipped ? '. ' + t.skipped + ': ' + t.cells(skipped) : ''),
    );
  }
  protected clipboard(e: ClipboardEvent) {
    if (this.edit() || !e.clipboardData || this.cell !== this.cell.ownerDocument.activeElement)
      return;
    e.preventDefault();
    if (e.type === 'paste') {
      if (!e.clipboardData.types.includes('text/plain')) return;
      this.change(parseTsv(e.clipboardData.getData('text/plain')), 'pasted');
      return;
    }
    const { top, left, bottom, right } = this.range();
    const columns = this.columns().slice(left, right + 1);
    const data = this.rows()
      .slice(top, bottom + 1)
      .map((row) => columns.map((col) => this.values.format(col, row[col.key])));
    e.clipboardData.setData('text/plain', serialize(data));
    if (e.type === 'cut' && !this.readonly()) this.change(null, 'cleared');
    else this.announce('copied', data.length * columns.length);
  }

  private touch = false;
  protected pointer: number | null = null;
  protected press(e: PointerEvent, r: number, c: number) {
    this.pointer = null;
    this.touch = e.pointerType === 'touch';
    if (
      e.button !== 0 ||
      e.pointerType === 'touch' ||
      (e.target as HTMLElement).closest('vd-field')
    )
      return;
    e.preventDefault();
    this.finish(true);
    this.go({ r, c }, e.shiftKey);
    this.pointer = e.pointerId;
    if ((e.currentTarget as HTMLElement).hasPointerCapture?.(e.pointerId))
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
  }
  protected drag(e: PointerEvent, r: number, c: number) {
    if (!(e.buttons & 1) || this.edit()) this.pointer = null;
    if (this.pointer === e.pointerId && e.pointerType !== 'touch') this.go({ r, c }, true);
  }
  protected click(e: MouseEvent, r: number, c: number) {
    if (this.edit() || e.shiftKey || (e.target as HTMLElement).closest('vd-field')) return;
    if (this.touch || (e as PointerEvent).pointerType === 'touch') {
      if (this.active().r === r && this.active().c === c) this.begin();
      else this.go({ r, c });
    } else if (
      this.columns()[c].type === 'boolean' &&
      this.active().r === r &&
      this.active().c === c &&
      e.detail === 1
    )
      this.begin();
  }
  protected doubleClick(e: MouseEvent) {
    if (
      this.columns()[this.active().c].type !== 'boolean' &&
      !(e.target as HTMLElement).closest('vd-field')
    )
      this.begin();
  }
}
