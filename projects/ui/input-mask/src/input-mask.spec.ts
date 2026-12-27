import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, pattern } from '@angular/forms/signals';
import { VdInput } from '@vadem/ui/input';
import { VdInputMask } from './input-mask';

@Component({
  imports: [FormsModule, ReactiveFormsModule, FormField, VdInput, VdInputMask],
  template: `
    <input vdInput [vdMask]="mask()" [formControl]="control" type="tel" inputmode="tel" />
    <input [formControl]="beforeControl" vdInput [vdMask]="mask()" />
    <input vdInput [vdMask]="mask()" [(ngModel)]="model" />
    <input vdInput [vdMask]="mask()" [formField]="field" />
  `,
})
class Host {
  readonly mask = signal('00-00');
  control = new FormControl('');
  beforeControl = new FormControl('');
  model = '';
  field = form(signal(''), (path) => pattern(path, /^\d{2}-\d{2}$/));
}

describe('VdInputMask', () => {
  it('commits only formatted values to all three native bindings, regardless of directive order, including IME', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
    const { control, beforeControl, field } = fixture.componentInstance;
    const values: string[] = [];
    const beforeValues: string[] = [];
    control.valueChanges.subscribe((v) => values.push(v!));
    beforeControl.valueChanges.subscribe((v) => beforeValues.push(v!));
    const inputs = Array.from<HTMLInputElement>(fixture.nativeElement.querySelectorAll('input'));

    function edit(value: string, type: string) {
      for (const el of inputs) {
        el.value = value;
        el.dispatchEvent(new Event(type, { bubbles: true }));
      }
    }

    expect(inputs[0].getAttribute('type')).toBe('tel');
    expect(inputs[0].getAttribute('inputmode')).toBe('tel');
    expect(inputs[1].getAttribute('type')).toBeNull();
    expect(inputs[1].getAttribute('inputmode')).toBeNull();

    edit('123', 'input');
    expect(values).toEqual(['12-3']);
    expect(beforeValues).toEqual(['12-3']);
    expect(control.hasError('vdMask')).toBe(true);
    expect(beforeControl.hasError('vdMask')).toBe(true);
    expect(fixture.componentInstance.model).toBe('12-3');
    expect(field().invalid()).toBe(true);

    edit('12-3', 'compositionstart');
    edit('12-34x', 'input');
    expect(field().value()).toBe('12-3');
    expect(values).toHaveLength(1);
    expect(beforeValues).toHaveLength(1);

    edit('12-34x', 'compositionend');
    expect(values).toEqual(['12-3', '12-34']);
    expect(beforeValues).toEqual(['12-3', '12-34']);
    expect(control.valid).toBe(true);
    expect(beforeControl.valid).toBe(true);
    expect(fixture.componentInstance.model).toBe('12-34');
    expect(field().value()).toBe('12-34');
    expect(field().invalid()).toBe(false);

    edit('', 'input');
    expect(control.valid).toBe(true);
    expect(beforeControl.valid).toBe(true);
  });

  it('supports undo and redo via keyboard and re-validates when mask changes', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const { control, mask } = fixture.componentInstance;
    const el = fixture.nativeElement.querySelector('input') as HTMLInputElement;

    const type = (nextValue: string, inputType = 'insertText') => {
      el.dispatchEvent(new InputEvent('beforeinput', { inputType, cancelable: true }));
      el.value = nextValue;
      el.setSelectionRange(nextValue.length, nextValue.length);
      el.dispatchEvent(new InputEvent('input', { inputType, bubbles: true }));
    };

    type('12');
    expect(el.value).toBe('12');
    type('123');
    expect(el.value).toBe('12-3');
    expect(control.value).toBe('12-3');

    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, cancelable: true }));
    expect(el.value).toBe('12');
    expect(control.value).toBe('12');

    el.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Z', ctrlKey: true, shiftKey: true, cancelable: true }),
    );
    expect(el.value).toBe('12-3');
    expect(control.value).toBe('12-3');

    type('12-34');
    expect(control.valid).toBe(true);

    mask.set('00-00-00');
    fixture.detectChanges();
    expect(control.hasError('vdMask')).toBe(true);
  });
});
