import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { VdField } from '@vadem/ui/field';
import { VdAmountInput } from './amount-input';

@Component({
  imports: [VdAmountInput, VdField, ReactiveFormsModule, FormField],
  template: `
    <vd-field label="Transfer" hint="In dollars" error="Required" descriptionIds="extra">
      <vd-amount-input aria-label="Ignored" [formControl]="control" currency="USD" locale="en" />
    </vd-field>
    <vd-amount-input aria-label="Price" [formField]="fields.price" locale="en" />
  `,
})
class Host {
  readonly control = new FormControl<number | null>(null, Validators.required);
  readonly data = signal<{ price: number | null }>({ price: null });
  readonly fields = form(this.data, (path) => required(path.price));
}

function edit(input: HTMLInputElement, text: string) {
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}
function blur(input: HTMLInputElement) {
  input.dispatchEvent(new Event('blur'));
}

describe('VdAmountInput', () => {
  function setup() {
    const fixture = TestBed.createComponent(VdAmountInput);
    const set = fixture.componentRef.setInput.bind(fixture.componentRef);
    set('locale', 'en');
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector('input')!;
    return { fixture, set, root, input, component: fixture.componentInstance };
  }
  it('emits changed numbers while keeping the draft and replaces it on external writes', () => {
    const { fixture, set, input, component } = setup();
    const values: (number | null)[] = [];
    component.value.subscribe((value) => values.push(value));
    set('currency', 'USD');
    fixture.detectChanges();
    input.focus();
    for (const text of ['01234', '01234,', '01234,5', '01234,50']) {
      edit(input, text);
      fixture.detectChanges();
      expect(input.value).toBe(text);
    }
    expect(values).toEqual([1234, 1234.5]);
    input.blur();
    fixture.detectChanges();
    expect(input.value).toBe('1,234.50');
    input.focus();
    fixture.detectChanges();
    expect(input.value).toBe('1,234.50');
    set('locale', 'uk');
    fixture.detectChanges();
    expect(input.value).toBe('1,234.50');
    set('locale', 'en');
    edit(input, '007');
    fixture.detectChanges();
    set('value', 2500);
    fixture.detectChanges();
    expect(input.value).toBe('2,500');
    edit(input, '');
    blur(input);
    fixture.detectChanges();
    expect(component.value()).toBeNull();
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });
  it('formats Enter without cancelling submission or touching the field', () => {
    const { fixture, input, component } = setup();
    let touches = 0;
    component.touch.subscribe(() => touches++);
    edit(input, '1234.5');
    expect(
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })),
    ).toBe(true);
    fixture.detectChanges();
    expect(input.value).toBe('1,234.5');
    expect(touches).toBe(0);
    blur(input);
    expect(touches).toBe(1);
  });
  it('does not parse grouped whole values again on Enter or blur', () => {
    const { fixture, set, input, component } = setup();
    set('fractionDigits', 3);
    fixture.detectChanges();
    edit(input, '1234');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(input.value).toBe('1,234');
    blur(input);
    fixture.detectChanges();
    expect(component.value()).toBe(1234);
  });
  it('keeps unreadable text and applies currency precision', () => {
    const { fixture, set, input, component, root } = setup();
    set('currency', 'JPY');
    fixture.detectChanges();
    edit(input, '42.5');
    fixture.detectChanges();
    expect(root.hasAttribute('data-invalid')).toBe(false);
    blur(input);
    fixture.detectChanges();
    expect(component.value()).toBeNull();
    expect(input.value).toBe('42.5');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(root.textContent).toContain('Enter an amount, such as 1,234.50.');
    set('fractionDigits', 1);
    fixture.detectChanges();
    edit(input, '42.5');
    blur(input);
    fixture.detectChanges();
    expect(component.value()).toBe(42.5);
    expect(root.hasAttribute('data-invalid')).toBe(false);
  });
  it('retains the number and original text outside inclusive bounds', () => {
    const { fixture, set, input, component, root } = setup();
    set('minValue', -1000);
    set('maxValue', 10);
    fixture.detectChanges();
    expect(input.inputMode).toBe('text');
    edit(input, '01234');
    fixture.detectChanges();
    expect(root.hasAttribute('data-invalid')).toBe(false);
    blur(input);
    fixture.detectChanges();
    expect(root.textContent).toContain('From -1,000 to 10.');
    expect(input.value).toBe('01234');
    expect(component.value()).toBe(1234);
    for (const value of ['10', '-1000']) {
      edit(input, value);
      blur(input);
      fixture.detectChanges();
      expect(root.hasAttribute('data-invalid')).toBe(false);
    }
  });
  it('focuses the input and hides messages after a new value or a form reset', () => {
    const { fixture, set, input, component, root } = setup();
    component.focus();
    expect(document.activeElement).toBe(input);
    set('maxValue', 10);
    const leave = () => {
      edit(input, '500');
      blur(input);
      set('touched', true);
      fixture.detectChanges();
      expect(root.textContent).toContain('10');
    };
    leave();
    set('touched', false);
    fixture.detectChanges();
    expect(root.hasAttribute('data-invalid')).toBe(false);
    expect(component.value()).toBe(500);
    leave();
    set('value', 600);
    fixture.detectChanges();
    expect(root.hasAttribute('data-invalid')).toBe(false);
  });
  it('only gates explicit invalid when touched is false', () => {
    const { fixture, set, root } = setup();
    set('invalid', true);
    fixture.detectChanges();
    expect(root.hasAttribute('data-invalid')).toBe(true);
    set('touched', false);
    fixture.detectChanges();
    expect(root.hasAttribute('data-invalid')).toBe(false);
  });
  it.each(['readonly', 'disabled'])('ignores edits and validation when %s', (state) => {
    const { fixture, set, input, component, root } = setup();
    set(state, true);
    set('value', 123);
    set('maxValue', 100);
    fixture.detectChanges();
    expect(input.hasAttribute(state)).toBe(true);
    edit(input, 'bad');
    blur(input);
    fixture.detectChanges();
    expect(component.value()).toBe(123);
    expect(root.hasAttribute('data-invalid')).toBe(false);
  });
  it('connects reactive forms, label and active field descriptions', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const control = fixture.componentInstance.control;
    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector('input')!;
    expect(root.querySelector('label')!.htmlFor).toBe(input.id);
    expect(input.hasAttribute('aria-label')).toBe(false);
    expect(input.required).toBe(true);
    expect(input.getAttribute('aria-describedby')).toBe(
      root.querySelector('.vd-field__hint')!.id + ' extra',
    );
    edit(input, '12,5');
    await fixture.whenStable();
    expect(control.value).toBe(12.5);
    edit(input, 'oops');
    blur(input);
    await fixture.whenStable();
    expect(control.touched).toBe(true);
    expect(control.value).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBe(
      [
        root.querySelector('.vd-field__error')!.id,
        'extra',
        root.querySelector('.vd-amount-input__error')!.id,
      ].join(' '),
    );
    control.setValue(5000);
    control.disable();
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
    expect(input.value).toBe('5,000');
  });
  it('reports amount parse errors and touch to Signal Forms', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const price = host.fields.price();
    const input = (fixture.nativeElement as HTMLElement).querySelectorAll('input')[1];
    expect(input.getAttribute('aria-label')).toBe('Price');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    edit(input, '2.5');
    await fixture.whenStable();
    expect(host.data().price).toBe(2.5);
    edit(input, 'wrong');
    blur(input);
    await fixture.whenStable();
    expect(price.touched()).toBe(true);
    expect(price.errors().some((error) => error.kind === 'amount')).toBe(true);
    host.data.set({ price: 3200 });
    await fixture.whenStable();
    expect(input.value).toBe('3,200');
    expect(price.errors()).toEqual([]);
  });
});
