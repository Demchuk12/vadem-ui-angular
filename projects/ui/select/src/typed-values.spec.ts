import { Component, inject, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { VdCombobox, VdMultiSelect, VdOption, VdSelect } from '@vadem/ui/select';
import { expectTypeOf } from 'vitest';
import { installFakePopover } from '../../test-utils/fake-popover';

@Component({
  imports: [VdSelect, VdOption, VdCombobox, VdMultiSelect],
  template: `
    <vd-select [(value)]="city" (valueChange)="changed($event)">
      <vd-option value="kyiv">Kyiv</vd-option>
    </vd-select>
    <vd-combobox value="kyiv" (valueChange)="changed($event)" />
    <vd-multi-select [(value)]="cities" (valueChange)="cities.set($event)" />
  `,
})
class Strings {
  readonly city = signal<string | null>(null);
  readonly cities = signal<string[]>([]);
  readonly select = viewChild.required(VdSelect);
  readonly injected = inject(VdSelect, { optional: true });
  changed(value: string | null) {
    this.city.set(value);
  }
}

interface Item {
  id: number;
}
@Component({
  imports: [VdSelect, VdCombobox, VdMultiSelect, VdOption, ReactiveFormsModule],
  template: `
    <vd-select [formControl]="single" [compareWith]="same" (valueChange)="changes.push($event)">
      <vd-option [value]="null">None</vd-option>
      <vd-option [value]="item">One</vd-option>
    </vd-select>
    <vd-combobox
      remote
      [formControl]="combo"
      [compareWith]="same"
      (valueChange)="changes.push($event)"
    >
      <vd-option [value]="null">None</vd-option>
      @if (shown()) {
        <vd-option [value]="item">One</vd-option>
      }
    </vd-combobox>
    <vd-multi-select [formControl]="multi" [compareWith]="same" [labelFor]="fallback" selectAll>
      @if (shown()) {
        <vd-option [value]="item">{{ label() }}</vd-option>
        <vd-option [value]="{ id: 2 }">Two</vd-option>
      }
    </vd-multi-select>
  `,
})
class Objects {
  readonly single = new FormControl<Item | null>(null);
  readonly combo = new FormControl<Item | null>(null);
  readonly multi = new FormControl<Item[]>([]);
  readonly item = { id: 1 };
  readonly shown = signal(true);
  readonly label = signal('One');
  readonly changes: (Item | null)[] = [];
  readonly same = (a: Item, b: Item) => a.id === b.id;
  readonly fallback = (item: Item) => 'Item ' + item.id;
}

@Component({
  imports: [VdSelect, VdCombobox, VdMultiSelect, VdOption],
  template: `
    <vd-select [(value)]="number"><vd-option [value]="0">Zero</vd-option></vd-select>
    <vd-combobox [(value)]="boolean"><vd-option [value]="false">No</vd-option></vd-combobox>
    <vd-multi-select [(value)]="both">
      <vd-option [value]="0">Zero</vd-option>
      <vd-option [value]="false">No</vd-option>
    </vd-multi-select>
  `,
})
class Primitives {
  readonly number = signal<number | null>(null);
  readonly boolean = signal<boolean | null>(null);
  readonly both = signal<(number | boolean)[]>([]);
}

describe('typed selection', () => {
  beforeAll(installFakePopover);

  it('retains the string API for signals, literals, queries and injection', () => {
    const fixture = TestBed.createComponent(Strings);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    const selected: string | null = host.select().value();
    const injected: string | null | undefined = host.injected?.value();
    expect(selected).toBeNull();
    expect(injected).toBeUndefined();
    expectTypeOf<VdSelect['value']>().returns.toEqualTypeOf<string | null>();
    expectTypeOf<VdOption['value']>().returns.toEqualTypeOf<string>();
    expectTypeOf<VdMultiSelect['value']>().returns.toEqualTypeOf<string[]>();
    expectTypeOf<VdCombobox['value']>().returns.toEqualTypeOf<string | null>();
    fixture.nativeElement.querySelector('vd-option').click();
    expect(host.city()).toBe('kyiv');
  });

  it('selects and removes zero and false as distinct values', () => {
    const fixture = TestBed.createComponent(Primitives);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const host = fixture.componentInstance;
    root.querySelectorAll<HTMLElement>('vd-option').forEach((o) => o.click());
    fixture.detectChanges();
    expect(host.number()).toBe(0);
    expect(host.boolean()).toBe(false);
    expect(root.querySelector('input')!.value).toBe('No');
    expect(host.both()).toEqual([0, false]);
    root.querySelector<HTMLButtonElement>('.vd-multi-select__remove')!.click();
    expect(host.both()).toEqual([false]);
    host.both.set([123]);
    fixture.detectChanges();
    expect(root.querySelector('.vd-multi-select__label')?.textContent).toBe('123');
  });

  function setup() {
    const fixture = TestBed.createComponent(Objects);
    const render = () => fixture.detectChanges();
    render();
    const root = fixture.nativeElement as HTMLElement;
    const host = fixture.componentInstance;
    const chips = () =>
      Array.from(root.querySelectorAll('.vd-multi-select__label'), (el) => el.textContent);
    return { host, root, render, chips };
  }

  for (const kind of ['single', 'combo'] as const) {
    it(
      kind + ' displays null, keeps equal form values silent and remembers equal objects remotely',
      () => {
        const { host, root, render } = setup();
        const control = host[kind];
        const wrapper = root.querySelector(kind === 'single' ? 'vd-select' : 'vd-combobox')!;
        const label = () =>
          wrapper.querySelector('input')?.value ??
          wrapper.querySelector('.vd-select__value')!.textContent.trim();
        const [none, one] = wrapper.querySelectorAll<HTMLElement>('vd-option');
        expect(label()).toBe('None');
        none.click();
        expect(host.changes).toEqual([]);
        one.click();
        render();
        expect(control.value).toBe(host.item);
        expect(label()).toBe('One');
        const copy = { id: 1 };
        control.setValue(copy);
        render();
        host.changes.length = 0;
        const changed = vi.fn();
        control.valueChanges.subscribe(changed);
        one.click();
        expect(control.value).toBe(copy);
        expect(changed).not.toHaveBeenCalled();
        expect(host.changes).toEqual([]);
        host.shown.set(false);
        render();
        expect(label()).toBe('One');
        none.click();
        render();
        expect(control.value).toBeNull();
        expect(label()).toBe('None');
      },
    );
  }

  it('forgets a removed chip before a later external selection', () => {
    const { host, root, render, chips } = setup();
    root.querySelector<HTMLElement>('vd-multi-select vd-option')!.click();
    render();
    host.shown.set(false);
    render();
    expect(chips()).toEqual(['One']);
    host.multi.reset();
    render();
    host.multi.setValue([{ id: 1 }]);
    render();
    expect(chips()).toEqual(['Item 1']);
  });

  it('deduplicates, toggles and removes form objects by key and resolves chip labels in order', () => {
    const { host, root, render, chips } = setup();
    host.multi.setValue([{ id: 1 }, { id: 1 }, { id: 3 }]);
    render();
    expect(chips()).toEqual(['One', 'Item 3']);
    root.querySelector<HTMLElement>('vd-multi-select vd-option')!.click();
    expect(host.multi.value).toEqual([{ id: 3 }]);
    root.querySelector<HTMLButtonElement>('button[role=option]')!.click();
    render();
    expect(host.multi.value).toEqual([{ id: 3 }, { id: 1 }, { id: 2 }]);
    host.shown.set(false);
    host.multi.setValue([{ id: 1 }, { id: 2 }, { id: 3 }]);
    render();
    expect(chips()).toEqual(['One', 'Two', 'Item 3']);
    host.label.set('Updated');
    host.shown.set(true);
    render();
    expect(chips()[0]).toBe('Updated');
    root.querySelector<HTMLButtonElement>('.vd-multi-select__remove')!.click();
    expect(host.multi.value).toEqual([{ id: 2 }, { id: 3 }]);
  });
});
