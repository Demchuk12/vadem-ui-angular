import {
  DestroyRef,
  Directive,
  ElementRef,
  OnChanges,
  Renderer2,
  computed,
  forwardRef,
  inject,
  input,
} from '@angular/core';
import { AbstractControl, COMPOSITION_BUFFER_MODE, NG_VALIDATORS, Validator } from '@angular/forms';
import { compileMask, Selection } from './core/mask';

@Directive({
  selector: 'input[vdInput][vdMask]',
  providers: [
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => VdInputMask), multi: true },
    { provide: COMPOSITION_BUFFER_MODE, useValue: false },
  ],
})
export class VdInputMask implements Validator, OnChanges {
  readonly vdMask = input.required<string>();
  private readonly mask = computed(() => compileMask(this.vdMask()));
  private readonly el: HTMLInputElement = inject(ElementRef).nativeElement;
  private before?: Selection;
  private dispatched?: Event;
  private composing = false;
  private undo: Selection[] = [];
  private redo: Selection[] = [];
  private last?: string;
  private changed?: () => void;

  constructor() {
    const renderer = inject(Renderer2);
    const destroy = inject(DestroyRef);
    const listen = (name: string, listener: (event: InputEvent) => void) =>
      destroy.onDestroy(renderer.listen(this.el, name, listener, { capture: true }));
    listen('beforeinput', (event) => {
      if (this.composing) return;
      if (
        event.cancelable &&
        ['historyUndo', 'historyRedo'].includes(event.inputType) &&
        this.restore(event.inputType === 'historyRedo')
      ) {
        event.preventDefault();
      } else this.before = this.selection();
    });
    listen('input', (event) => {
      if (event === this.dispatched) return;
      if (this.composing || event.isComposing) event.stopImmediatePropagation();
      else this.format(event.inputType ?? '');
    });
    listen('compositionstart', () => {
      this.before = this.selection();
      this.composing = true;
    });
    listen('compositionend', () => {
      this.composing = false;
      this.format('insertCompositionText');
      this.notify();
    });
    destroy.onDestroy(
      renderer.listen(this.el, 'keydown', (event: KeyboardEvent) => {
        if (this.composing || event.altKey || !(event.ctrlKey || event.metaKey)) return;
        const key = /^[a-z]$/i.test(event.key)
          ? event.key.toLowerCase()
          : event.code === 'KeyZ'
            ? 'z'
            : event.code === 'KeyY'
              ? 'y'
              : '';
        if ((key === 'z' || key === 'y') && this.restore(key === 'y' || event.shiftKey))
          event.preventDefault();
      }),
    );
  }

  ngOnChanges(): void {
    this.undo = [];
    this.redo = [];
    this.changed?.();
  }

  validate(control: AbstractControl) {
    const value = control.value;
    if (value == null || value === '') return null;
    return this.mask().complete(String(value)) ? null : { vdMask: true };
  }

  registerOnValidatorChange(fn: () => void): void {
    this.changed = fn;
  }

  private selection(): Selection {
    const { value, selectionStart, selectionEnd } = this.el;
    return { value, start: selectionStart ?? value.length, end: selectionEnd ?? value.length };
  }

  private format(type: string): void {
    const after = this.selection();
    const before = this.before;
    this.before = undefined;
    const result = before ? this.mask().edit(before, after, type) : this.mask().normalize(after);
    if (before ? before.value !== this.last : after.value !== this.last) this.undo = [];
    if (before && before.value !== result.value) {
      this.undo.push(before);
      if (this.undo.length > 100) this.undo.shift();
      this.redo = [];
    }
    this.write(result);
  }

  private write({ value, start, end }: Selection): void {
    this.last = value;
    if (this.el.value !== value) this.el.value = value;
    if (this.el.selectionStart !== null) this.el.setSelectionRange(start, end);
  }

  private restore(redo: boolean): boolean {
    if (this.el.readOnly || this.el.disabled || this.last !== this.el.value) return false;
    const entry = (redo ? this.redo : this.undo).pop();
    if (!entry) return false;
    (redo ? this.undo : this.redo).push(this.selection());
    this.write(entry);
    this.notify();
    return true;
  }

  private notify(): void {
    this.dispatched = new Event('input', { bubbles: true });
    this.el.dispatchEvent(this.dispatched);
    this.dispatched = undefined;
  }
}
