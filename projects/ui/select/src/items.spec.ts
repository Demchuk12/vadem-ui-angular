import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { VdField } from '@vadem/ui/field';
import { VdCombobox, VdMultiSelect, VdSelect, type VdSelectItem } from '@vadem/ui/select';
import { vi } from 'vitest';
import { installFakePopover } from '../../test-utils/fake-popover';
import { itemRows } from './core/items';
import { itemWindow } from './item-window';

const items: VdSelectItem<number>[] = Array.from({ length: 10_000 }, (_, value) => ({
  value,
  label: value === 8000 ? 'Луцьк' : 'Офіс ' + value,
  disabled: value === 1,
}));

@Component({
  imports: [
    VdField,
    VdSelect,
    VdCombobox,
    VdMultiSelect,
    ReactiveFormsModule,
    FormsModule,
    FormField,
  ],
  template: `
    <vd-field label="Офіс"><vd-select [items]="items" [formControl]="office" /></vd-field>
    <vd-combobox [items]="items" [(ngModel)]="city" />
    <vd-multi-select
      [items]="items"
      [formField]="offices"
      selectAll
      [maxSelected]="2"
      creatable
      (create)="created = $event"
    />
  `,
})
class Host {
  readonly items = items;
  readonly office = new FormControl(9000);
  city: number | null = null;
  readonly selected = signal<number[]>([]);
  readonly offices = form(this.selected);
  created = '';
}

describe('items', () => {
  beforeAll(installFakePopover);
  afterEach(() => document.body.replaceChildren());
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    document.body.appendChild(root);
    const [select, combo, multi] = Array.from(
      root.querySelectorAll<HTMLInputElement>('[role=combobox]'),
    );
    function key(el: HTMLElement, key: string) {
      el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      fixture.detectChanges();
    }
    function fill(el: HTMLInputElement, value: string) {
      el.value = value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
    }
    const active = (el: HTMLElement) =>
      root.querySelector('[id="' + el.getAttribute('aria-activedescendant') + '"]')!;
    return {
      fixture,
      root,
      host: fixture.componentInstance,
      select,
      combo,
      multi,
      key,
      fill,
      active,
    };
  }

  it('maps labels, values and disabled state, and keeps the id of a value', () => {
    let count = 0;
    const id = () => `test-item-${count++}`;
    const rows = itemRows(items.slice(0, 2), id);
    expect(rows.map((r) => [r.id, r.value(), r.textLabel(), r.disabled()])).toEqual([
      ['test-item-0', 0, 'Офіс 0', false],
      ['test-item-1', 1, 'Офіс 1', true],
    ]);
    const next = itemRows([items[5], items[1], items[1]], id, rows);
    expect(next.map((r) => r.id)).toEqual(['test-item-2', 'test-item-1', 'test-item-3']);
  });

  it('preserves total height with a single extra active row before or after the window', () => {
    for (const active of [0, 5000, 9999]) {
      const { slots, after } = itemWindow(10000, 32.5, 320, 162500, active);
      expect(slots.length).toBeLessThan(25);
      expect(slots.filter((s) => s.index === active)).toHaveLength(1);
      expect(slots.some((s) => s.index === 5000)).toBe(true);
      expect(slots.reduce((sum, s) => sum + s.gap + 32.5, after)).toBe(325000);
    }
    expect(itemWindow(0, 0, 0, 0, -1).slots).toEqual([]);
  });

  it('opens on a distant reactive value, skips disabled rows and resolves typeahead', () => {
    const { root, host, select, key, active } = setup();
    expect(select.textContent).toContain('Офіс 9000');
    expect(root.querySelector('label')!.htmlFor).toBe(select.id);
    key(select, 'ArrowDown');
    expect(active(select).getAttribute('aria-posinset')).toBe('9001');
    expect(active(select).getAttribute('aria-setsize')).toBe('10000');
    expect(root.querySelectorAll('[role=option]').length).toBeLessThan(60);
    key(select, 'End');
    expect(active(select).textContent).toContain('9999');
    key(select, 'Home');
    key(select, 'ArrowDown');
    expect(active(select).textContent).toContain('Офіс 2');
    key(select, 'л');
    expect(active(select).textContent).toContain('Луцьк');
    key(select, 'Enter');
    expect(host.office.value).toBe(8000);
  });

  it('reveals the measured distant row and keeps it mounted after a scroll', () => {
    const { fixture, root, select, key, active } = setup();
    const measure = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 180, 34));
    const reveal = vi.spyOn(Element.prototype, 'scrollIntoView');
    try {
      const list = root.querySelector<HTMLElement>('[role=listbox]')!;
      Object.defineProperty(list, 'clientHeight', { value: 320 });
      key(select, 'ArrowDown');
      fixture.detectChanges();
      expect(reveal).toHaveBeenCalledWith({ block: 'nearest' });
      expect(reveal.mock.contexts.at(-1)).toBe(active(select));
      expect(list.querySelector<HTMLElement>('[role=presentation]')!.style.height).not.toBe('');
      reveal.mockClear();
      list.scrollTop = 340000;
      list.dispatchEvent(new Event('scroll'));
      fixture.detectChanges();
      expect(list.querySelector('[aria-posinset="10000"]')).not.toBeNull();
      expect(active(select).textContent).toContain('9000');
      expect(reveal).not.toHaveBeenCalled();
    } finally {
      measure.mockRestore();
      reveal.mockRestore();
    }
  });

  it('filters, resets positions and updates ngModel', () => {
    const { host, combo, fill, active, key } = setup();
    fill(combo, '999');
    expect(active(combo).getAttribute('aria-posinset')).toBe('1');
    expect(active(combo).getAttribute('aria-setsize')).toBe('19');
    fill(combo, 'no match');
    expect(combo.hasAttribute('aria-activedescendant')).toBe(false);
    fill(combo, 'луц');
    key(combo, 'Enter');
    expect(host.city).toBe(8000);
  });

  it('keeps the active value when the items are replaced, and leaves Home to the caret', async () => {
    const fixture = TestBed.createComponent(VdCombobox<number>);
    fixture.componentRef.setInput('items', items.slice(10, 20));
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const input = root.querySelector('input')!;
    const active = () =>
      root.querySelector('[id="' + input.getAttribute('aria-activedescendant') + '"]');
    const press = (key: string) => {
      const event = new KeyboardEvent('keydown', { key, cancelable: true });
      input.dispatchEvent(event);
      fixture.detectChanges();
      return event;
    };
    input.click();
    fixture.detectChanges();
    press('ArrowDown');
    press('ArrowDown');
    expect(press('Home').defaultPrevented).toBe(false);
    expect(active()!.textContent).toContain('Офіс 12');

    fixture.componentRef.setInput('items', items.slice(5, 20));
    fixture.detectChanges();
    expect(active()!.textContent).toContain('Офіс 12');
    fixture.componentRef.setInput('items', items.slice(15, 20));
    await fixture.whenStable();
    expect(active()!.textContent).toContain('Офіс 15');
  });

  it('applies the limit to select all, clears and creates with Signal Forms', () => {
    const { multi, host, key, active, fill } = setup();
    key(multi, 'ArrowDown');
    expect(active(multi).getAttribute('aria-posinset')).toBe('1');
    key(multi, 'ArrowUp');
    expect(active(multi).hasAttribute('aria-posinset')).toBe(false);
    key(multi, 'Enter');
    expect(host.selected()).toEqual([0, 2]);
    key(multi, 'Backspace');
    key(multi, 'Backspace');
    fill(multi, 'Новий');
    key(multi, 'Enter');
    expect(host.created).toBe('Новий');
  });

  it('selects and clears 10,000 values without rendering thousands of chips', () => {
    const fixture = TestBed.createComponent(VdMultiSelect<number>);
    fixture.componentRef.setInput(
      'items',
      Array.from({ length: 10000 }, (_, value) => ({ value, label: String(value) })),
    );
    fixture.componentRef.setInput('selectAll', true);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    root.querySelector('input')!.click();
    fixture.detectChanges();
    const all = root.querySelector<HTMLButtonElement>('button[role=option]')!;
    all.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toHaveLength(10000);
    expect(root.querySelectorAll('button').length).toBeLessThan(60);
    expect(all.getAttribute('aria-selected')).toBe('true');
    all.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toEqual([]);
  });
});
