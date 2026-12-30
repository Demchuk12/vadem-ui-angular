import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { VdAmountInput } from '@vadem/ui/amount-input';
import { VdDatePicker } from '@vadem/ui/calendar';
import { VdColorPicker } from '@vadem/ui/color-picker';
import { VdDateRangePicker } from '@vadem/ui/date-range-picker';
import { VdDateTimeInput } from '@vadem/ui/date-time-input';
import { VdInput } from '@vadem/ui/input';
import { VdMonthPicker } from '@vadem/ui/month-picker';
import { VdRangeSlider } from '@vadem/ui/range-slider';
import { VdRating } from '@vadem/ui/rating';
import { VdMultiSelect, VdSelect } from '@vadem/ui/select';
import { VdTagInput } from '@vadem/ui/tag-input';
import { VdTreeSelect } from '@vadem/ui/tree-select';
import { VdField } from './field';

const NAMES = [
  'vd-amount-input',
  'vd-color-picker',
  'vd-date-picker',
  'vd-date-range-picker',
  'vd-date-time-input',
  'vd-month-picker',
  'vd-multi-select',
  'vd-range-slider',
  'vd-rating',
  'vd-select',
  'vd-tag-input',
  'vd-tree-select',
  'input',
] as const;

@Component({
  imports: [
    VdAmountInput,
    VdColorPicker,
    VdDatePicker,
    VdDateRangePicker,
    VdDateTimeInput,
    VdField,
    VdInput,
    VdMonthPicker,
    VdMultiSelect,
    VdRangeSlider,
    VdRating,
    VdSelect,
    VdTagInput,
    VdTreeSelect,
    ReactiveFormsModule,
  ],
  template: `
    <form [formGroup]="form">
      <div formGroupName="details">
        <vd-field label="vd-amount-input" error="Choose a value.">
          <vd-amount-input formControlName="vd-amount-input" />
        </vd-field>
        <vd-field label="vd-color-picker" error="Choose a value.">
          <vd-color-picker formControlName="vd-color-picker" />
        </vd-field>
        <vd-field label="vd-date-picker" error="Choose a value.">
          <vd-date-picker formControlName="vd-date-picker" />
        </vd-field>
        <vd-field label="vd-date-range-picker" error="Choose a value.">
          <vd-date-range-picker formControlName="vd-date-range-picker" />
        </vd-field>
        <vd-field label="vd-date-time-input" error="Choose a value.">
          <vd-date-time-input formControlName="vd-date-time-input" />
        </vd-field>
        <vd-field label="vd-month-picker" error="Choose a value.">
          <vd-month-picker formControlName="vd-month-picker" />
        </vd-field>
        <vd-field label="vd-multi-select" error="Choose a value.">
          <vd-multi-select formControlName="vd-multi-select" />
        </vd-field>
        <vd-field label="vd-range-slider" error="Choose a value.">
          <vd-range-slider label="Range" formControlName="vd-range-slider" />
        </vd-field>
        <vd-field label="vd-rating" error="Choose a value.">
          <vd-rating label="Rating" formControlName="vd-rating" />
        </vd-field>
        <vd-field label="vd-select" error="Choose a value.">
          <vd-select formControlName="vd-select" />
        </vd-field>
        <vd-field label="vd-tag-input" error="Choose a value.">
          <vd-tag-input formControlName="vd-tag-input" />
        </vd-field>
        <vd-field label="vd-tree-select" error="Choose a value.">
          <vd-tree-select formControlName="vd-tree-select" />
        </vd-field>
        <vd-field label="input" error="Choose a value.">
          <input vdInput formControlName="input" />
        </vd-field>
      </div>
    </form>
  `,
})
class Host {
  readonly details = new FormGroup(
    Object.fromEntries(
      NAMES.map((name) => [name, new FormControl<unknown>(null, () => ({ rejected: true }))]),
    ),
  );
  readonly form = new FormGroup({ details: this.details });
}

describe('formControlName', () => {
  it.each(NAMES)('shows the state of the control on %s', async (name) => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const field = [...(fixture.nativeElement as HTMLElement).querySelectorAll('vd-field')][
      NAMES.indexOf(name)
    ];
    const invalid = () => field.querySelector('[aria-invalid="true"]');
    const control = fixture.componentInstance.details.controls[name];
    expect(invalid()).toBeNull();

    control.markAsTouched();
    await fixture.whenStable();
    expect(invalid()).not.toBeNull();
    expect(field.textContent).toContain('Choose a value.');

    control.clearValidators();
    control.updateValueAndValidity();
    await fixture.whenStable();
    expect(invalid()).toBeNull();
  });

  it('marks a control required by its validator', async () => {
    @Component({
      imports: [VdSelect, ReactiveFormsModule],
      template: `<form [formGroup]="form"><vd-select formControlName="value" /></form>`,
    })
    class Host {
      readonly form = new FormGroup({ value: new FormControl(null, Validators.required) });
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const trigger = (fixture.nativeElement as HTMLElement).querySelector('[role="combobox"]');
    expect(trigger?.getAttribute('aria-required')).toBe('true');
  });
});
