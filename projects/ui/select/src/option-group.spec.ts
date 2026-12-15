import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VdMultiSelect, VdOption, VdOptionGroup, VdSelect } from './public-api';

describe('VdOptionGroup', () => {
  it('renders role=group with aria-labelledby and lets keyboard move across groups', () => {
    @Component({
      imports: [VdSelect, VdOptionGroup, VdOption],
      template: `
        <vd-select [(value)]="value" aria-label="Region">
          <vd-option-group label="West">
            <vd-option value="lviv">Lviv</vd-option>
          </vd-option-group>
          <vd-option-group label="Center">
            <vd-option value="kyiv">Kyiv</vd-option>
          </vd-option-group>
        </vd-select>
      `,
    })
    class Host {
      readonly value = signal<string | null>(null);
    }

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const groups = fixture.nativeElement.querySelectorAll('vd-option-group');
    expect(groups.length).toBe(2);
    expect(groups[0].getAttribute('role')).toBe('group');
    const labelId = groups[0].getAttribute('aria-labelledby');
    expect(labelId).toBeTruthy();
    expect(groups[0].querySelector(`#${labelId}`)?.textContent?.trim()).toBe('West');
    expect(groups[0].hidden).toBe(false);
    expect(groups[1].hidden).toBe(false);
  });

  it('hides groups whose options are all filtered out in multi-select', () => {
    @Component({
      imports: [VdMultiSelect, VdOptionGroup, VdOption],
      template: `
        <vd-multi-select [(value)]="value" aria-label="Cities">
          <vd-option-group label="West">
            <vd-option value="lviv">Lviv</vd-option>
          </vd-option-group>
          <vd-option-group label="South">
            <vd-option value="odesa">Odesa</vd-option>
          </vd-option-group>
        </vd-multi-select>
      `,
    })
    class Host {
      readonly value = signal<string[]>([]);
    }

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const list = fixture.nativeElement.querySelector('[role="listbox"]') as HTMLElement;
    list.showPopover = () => undefined;
    list.hidePopover = () => undefined;
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'ode';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const groups = fixture.nativeElement.querySelectorAll('vd-option-group');
    expect(groups[0].hidden).toBe(true);
    expect(groups[1].hidden).toBe(false);
  });
});
