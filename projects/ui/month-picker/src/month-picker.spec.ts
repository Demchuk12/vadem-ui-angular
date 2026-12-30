import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { VdField } from '@vadem/ui/field';
import { TestBed } from '@angular/core/testing';
import { VdMonthPicker } from './month-picker';
import { periodAt, periodIndex, periodTarget } from './core/period';

@Component({
  imports: [VdMonthPicker, VdField, ReactiveFormsModule],
  template:
    '<vd-field label="Month" hint="Report"><vd-month-picker [formControl]="month" /></vd-field>',
})
class Host {
  readonly month = new FormControl<string | null>('2026-11');
}
describe('Month picker', () => {
  it('connects Field, clears through the form and honours disabled state', async () => {
    const f = TestBed.createComponent(Host);
    await f.whenStable();
    const root = f.nativeElement as HTMLElement;
    const trigger = root.querySelector('button')!;
    expect(root.querySelector('label')!.htmlFor).toBe(trigger.id);
    const description = trigger
      .getAttribute('aria-describedby')!
      .split(' ')
      .map((id) => root.querySelector('#' + id)!.textContent!.trim());
    expect(description).toEqual(['November 2026', 'Report']);
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' }));
    await f.whenStable();
    expect(f.componentInstance.month.value).toBeNull();
    f.componentInstance.month.disable();
    await f.whenStable();
    expect(trigger.disabled).toBe(true);
  });
  it('crosses years, mirrors horizontal arrows and moves to row edges', () => {
    const dec = periodIndex('2026-12', 'month')!;
    expect(periodAt(periodTarget('ArrowLeft', dec, true)!, 'month')).toBe('2027-01');
    expect(periodAt(periodTarget('Home', dec, false)!, 'month')).toBe('2026-10');
    expect(periodTarget('PageUp', 2026, false)).toBe(2014);
    expect(periodIndex('2026-13', 'month')).toBeNull();
  });
  it('renders four localized rows and clamps keyboard focus without choosing', async () => {
    const f = TestBed.createComponent(VdMonthPicker);
    f.componentRef.setInput('locale', 'uk');
    f.componentRef.setInput('value', '2026-12');
    f.componentRef.setInput('max', '2027-01');
    await f.whenStable();
    const root = f.nativeElement as HTMLElement;
    const active = () => root.querySelector<HTMLElement>('[tabindex="0"]')!;
    expect(root.querySelectorAll('tr')).toHaveLength(4);
    expect(active().textContent).toMatch(/гру/i);
    active().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await f.whenStable();
    expect(active().dataset['value']).toBe('2027-01');
    expect(root.querySelectorAll('td[aria-disabled=true]')).toHaveLength(11);
    expect(f.componentInstance.value()).toBe('2026-12');
  });
  it('pages twelve years with one tab stop', async () => {
    const f = TestBed.createComponent(VdMonthPicker);
    f.componentRef.setInput('mode', 'year');
    f.componentRef.setInput('value', '2026');
    await f.whenStable();
    const root = f.nativeElement as HTMLElement;
    expect(root.querySelectorAll('td')).toHaveLength(12);
    expect(root.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
    expect(root.querySelector('[aria-selected=true]')?.textContent?.trim()).toBe('2026');
  });

  it('clears by pointer when clearable, and never while readonly', async () => {
    const f = TestBed.createComponent(VdMonthPicker);
    f.componentRef.setInput('value', '2026-12');
    await f.whenStable();
    const root = f.nativeElement as HTMLElement;
    const clear = () =>
      [...root.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Clear');
    expect(clear()).toBeUndefined();

    f.componentRef.setInput('clearable', true);
    f.componentRef.setInput('readonly', true);
    await f.whenStable();
    clear()!.click();
    expect(f.componentInstance.value()).toBe('2026-12');

    f.componentRef.setInput('readonly', false);
    await f.whenStable();
    clear()!.click();
    await f.whenStable();
    expect(f.componentInstance.value()).toBeNull();
    expect(clear()).toBeUndefined();
  });

  it('ignores a click on a month outside the limits', async () => {
    const f = TestBed.createComponent(VdMonthPicker);
    f.componentRef.setInput('value', '2026-10');
    f.componentRef.setInput('max', '2026-11');
    await f.whenStable();
    const root = f.nativeElement as HTMLElement;
    root.querySelector<HTMLElement>('[data-value="2026-12"]')!.click();
    expect(f.componentInstance.value()).toBe('2026-10');
    root.querySelector<HTMLElement>('[data-value="2026-11"]')!.click();
    expect(f.componentInstance.value()).toBe('2026-11');
  });
});
