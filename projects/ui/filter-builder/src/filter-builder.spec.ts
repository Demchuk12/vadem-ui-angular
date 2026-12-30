import { TestBed } from '@angular/core/testing';
import { vdLocaleEn, vdLocaleProvider } from '@vadem/ui/locale';
import { VdFilterBuilder, type VdFilterGroup } from '@vadem/ui/filter-builder';

function setup() {
  TestBed.configureTestingModule({
    providers: [vdLocaleProvider({ ...vdLocaleEn, filterBuilder: undefined })],
  });
  const fixture = TestBed.createComponent(VdFilterBuilder);
  fixture.componentRef.setInput('fields', [
    { id: 'city', label: 'City', type: 'text' },
    { id: 'amount', label: 'Amount', type: 'number' },
  ]);
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  return {
    fixture,
    root,
    button: (name: string) =>
      Array.from(root.querySelectorAll('button')).find((b) => b.textContent.trim() === name)!,
  };
}

describe('VdFilterBuilder', () => {
  it('names controls with the English fallback and emits incomplete edits immediately', () => {
    const { fixture, root, button } = setup();
    const drafts: VdFilterGroup[] = [];
    fixture.componentInstance.value.subscribe((value) => drafts.push(value));
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Filters');
    button('Add condition').click();
    fixture.detectChanges();
    expect(root.querySelector('li')?.getAttribute('aria-label')).toBe('Condition 1');
    expect(root.querySelector('[aria-label="Remove condition 1, City"]')).toBeTruthy();
    const input = root.querySelector<HTMLInputElement>('input[aria-label="Value"]')!;
    input.value = 'L';
    input.dispatchEvent(new Event('input'));
    expect(drafts[0].items[0]).toMatchObject({ field: 'city', operator: 'contains', value: null });
    expect(drafts[1].items[0]).toMatchObject({ value: 'L' });
  });
  it('keeps missing fields visible, applies maxDepth and removes explicitly', () => {
    const { fixture, root, button } = setup();
    fixture.componentRef.setInput('label', 'Orders');
    fixture.componentRef.setInput('maxDepth', 1);
    fixture.componentRef.setInput('value', {
      id: 'q',
      match: 'all',
      items: [{ id: 'x', field: 'legacy', operator: 'equals', value: 4 }],
    });
    fixture.detectChanges();
    expect(root.getAttribute('aria-label')).toBe('Orders');
    expect(button('Add group')).toBeUndefined();
    expect(root.textContent).toContain('legacy');
    expect(root.textContent).toContain('no longer available');
    root.querySelector<HTMLButtonElement>('[aria-label="Remove condition 1, legacy"]')!.click();
    expect(fixture.componentInstance.value().items).toEqual([]);
  });
  it('propagates nested edits and disables the whole tree', () => {
    const { fixture, root, button } = setup();
    button('Add group').click();
    fixture.detectChanges();
    const nested = root.querySelector('[aria-label="Group 1"]')!;
    expect(nested.textContent).not.toContain('Add group');
    const input = nested.querySelector('input[type=text]') as HTMLInputElement;
    input.value = 'Kyiv';
    input.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.value().items[0]).toMatchObject({
      items: [{ value: 'Kyiv' }],
    });
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(root.hasAttribute('data-disabled')).toBe(true);
    expect(root.querySelector('button:enabled,input:enabled')).toBeNull();
  });

  it('moves focus across new rows, next, previous and the empty group', async () => {
    const { fixture, root, button } = setup();
    const add = button('Add condition');
    for (let count = 1; count <= 3; count++) {
      add.click();
      await fixture.whenStable();
      expect(root.ownerDocument.activeElement).toBe(
        root.querySelectorAll('[aria-label="Field"]')[count - 1],
      );
    }
    const [first, middle, last] = root.querySelectorAll<HTMLButtonElement>(
      'button[aria-label^="Remove condition"]',
    );
    for (const [remove, target] of [
      [middle, last],
      [last, first],
      [first, add],
    ]) {
      remove.click();
      await fixture.whenStable();
      expect(root.ownerDocument.activeElement).toBe(target);
    }
    button('Add group').click();
    await fixture.whenStable();
    expect(root.ownerDocument.activeElement).toBe(
      root.querySelector('vd-filter-builder [aria-label="Field"]'),
    );
  });
  it('keeps both bounds while editing and clears an incomplete number to null', () => {
    const { fixture, root } = setup();
    fixture.componentRef.setInput('value', {
      id: 'q',
      match: 'all',
      items: [{ id: 'x', field: 'amount', operator: 'between', value: null }],
    });
    fixture.detectChanges();
    const [from, to] = root.querySelectorAll<HTMLInputElement>('input[type="number"]');
    for (const [control, value] of [
      [from, '0'],
      [to, '3.5'],
      [from, ''],
    ] as const) {
      control.value = value;
      control.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    }
    expect(fixture.componentInstance.value().items[0]).toMatchObject({
      value: { from: null, to: 3.5 },
    });
  });
});
