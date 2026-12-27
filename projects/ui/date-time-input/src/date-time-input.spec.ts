import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { VdField } from '@vadem/ui/field';
import { vdLocaleProvider, vdLocaleUk } from '@vadem/ui/locale';
import { VdDateTimeInput } from './date-time-input';
import { splitDateTime, validPair } from './core/date-time';

@Component({
  imports: [VdDateTimeInput, VdField, ReactiveFormsModule, FormField],
  providers: [vdLocaleProvider(vdLocaleUk)],
  template: `<vd-field label="Подія" hint="Київ"
      ><vd-date-time-input
        locale="uk"
        [formControl]="control"
        [minuteStep]="15"
        minDateTime="2026-10-08T09:00"
        maxDateTime="2026-10-10T18:00"
    /></vd-field>
    <vd-date-time-input locale="uk" [formField]="fields.event" />`,
})
class Host {
  readonly control = new FormControl<string | null>(null, Validators.required);
  readonly data = signal<{ event: string | null }>({ event: null });
  readonly fields = form(this.data);
}

describe('Local date and time', () => {
  it('rejects offsets, impossible dates and seconds and applies native step base on boundary dates', () => {
    for (const bad of [
      '2026-02-29T10:00',
      '2026-10-10',
      '2026-01-01T11:00Z',
      '2026-01-01T00:00:00',
      '2026-01-01T24:00',
    ])
      expect(splitDateTime(bad)).toBeNull();
    const min = splitDateTime('2024-02-29T10:05');
    expect(validPair('2024-02-29', '10:20', min, null, 900)).toBe(true);
    expect(validPair('2024-02-29', '10:15', min, null, 900)).toBe(false);
    expect(validPair('2024-03-01', '00:15', min, null, 900)).toBe(true);
  });
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const inputs = root.querySelectorAll('input');
    return { fixture, host: fixture.componentInstance, root, inputs };
  }
  function type(input: HTMLInputElement, value: string) {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  }
  it('shares Field descriptions, clears stale models and preserves incomplete drafts', async () => {
    const {
      fixture,
      host,
      root,
      inputs: [date, time],
    } = await setup();
    expect(root.querySelector('label')!.htmlFor).toBe(date.id);
    expect(time.required).toBe(true);
    type(date, '8.10.26');
    await fixture.whenStable();
    expect(host.control.value).toBeNull();
    expect(host.control.errors?.['dateTime']).toBeTruthy();
    expect(root.querySelector('[role=alert]')?.textContent).toContain('дату й час');
    expect(date.getAttribute('aria-describedby')).toEqual(time.getAttribute('aria-describedby'));
    expect(time.min).toBe('09:00');
    expect(time.step).toBe('900');
    type(time, '09:15');
    await fixture.whenStable();
    expect(host.control.value).toBe('2026-10-08T09:15');
    type(time, '09:16');
    await fixture.whenStable();
    expect(host.control.value).toBeNull();
    expect(date.value).toBe('08.10.2026');
    host.control.reset();
    await fixture.whenStable();
    expect(time.value).toBe('');
    expect(date.value).toBe('');
    host.control.disable();
    await fixture.whenStable();
    expect(time.disabled && date.disabled).toBe(true);
  });
  it('accepts time first, propagates Signal Forms values and rejects partial edits', async () => {
    const { fixture, host, inputs } = await setup();
    type(inputs[3], '12:45');
    type(inputs[2], '31.12.26');
    await fixture.whenStable();
    expect(host.data().event).toBe('2026-12-31T12:45');
    type(inputs[2], '31.2.26');
    await fixture.whenStable();
    expect(host.data().event).toBeNull();
    expect(host.fields.event().invalid()).toBe(true);
    host.data.set({ event: '2026-11-08T10:00' });
    await fixture.whenStable();
    expect(inputs[2].value).toBe('08.11.2026');
    expect(inputs[3].value).toBe('10:00');
    expect(inputs[2].hasAttribute('aria-invalid')).toBe(false);
  });
  it('resets an invalid draft even while its model is already null', async () => {
    const {
      fixture,
      host,
      inputs: [date, time],
    } = await setup();
    type(date, '31.2.26');
    await fixture.whenStable();
    expect(date.value).toBe('31.2.26');
    expect(date.getAttribute('aria-invalid')).toBe('true');
    host.control.reset();
    await fixture.whenStable();
    expect(date.value).toBe('');
    expect(time.value).toBe('');
    expect(date.hasAttribute('aria-invalid')).toBe(false);
  });
});

describe('Date and time limits', () => {
  it('checks the date on both sides and the time only on the boundary days', () => {
    const min = { date: '2026-10-08', time: '09:00' };
    const max = { date: '2026-10-10', time: '18:00' };
    const valid = (date: string, time: string) => validPair(date, time, min, max, 60);
    expect(valid('2026-10-07', '12:00')).toBe(false);
    expect(valid('2026-10-08', '08:59')).toBe(false);
    expect(valid('2026-10-08', '09:00')).toBe(true);
    expect(valid('2026-10-09', '03:00')).toBe(true);
    expect(valid('2026-10-10', '18:01')).toBe(false);
    expect(valid('2026-10-11', '12:00')).toBe(false);
  });
});
