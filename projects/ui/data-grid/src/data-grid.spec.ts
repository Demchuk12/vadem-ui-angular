import { TestBed } from '@angular/core/testing';
import { VdDataGrid } from './data-grid';

function setup() {
  const fixture = TestBed.createComponent(VdDataGrid);
  fixture.componentRef.setInput('label', 'Prices');
  fixture.componentRef.setInput('rowKey', 'id');
  fixture.componentRef.setInput('columns', [
    { key: 'price', type: 'number', label: 'Price', required: true },
    { key: 'name', type: 'text', label: 'Name' },
  ]);
  fixture.componentRef.setInput(
    'rows',
    Array.from({ length: 10000 }, (_, id) => ({ id, name: 'Milk', price: 10 })),
  );
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  const active = () => root.querySelector<HTMLElement>('td[data-active]')!;
  active().focus();
  const key = (key: string, options: KeyboardEventInit = {}) => {
    root.ownerDocument.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options }),
    );
    fixture.detectChanges();
  };
  return { fixture, root, active, key };
}
describe('VdDataGrid', () => {
  it('renders a small accessible window and moves focus to the end', () => {
    const { root, active, key } = setup();
    expect(root.querySelector('[role=grid]')?.getAttribute('aria-rowcount')).toBe('10001');
    expect(root.querySelectorAll('td[tabindex="0"]')).toHaveLength(1);
    expect(root.querySelectorAll('tr').length).toBeLessThan(40);
    key('End', { ctrlKey: true, shiftKey: true });
    expect(active().parentElement?.getAttribute('aria-rowindex')).toBe('10001');
    expect(root.ownerDocument.activeElement).toBe(active());
    expect(active().getAttribute('aria-selected')).toBe('true');
  });
  it('links validation errors, cancels and emits after updating rows', () => {
    const { fixture, root, active, key } = setup();
    const events: unknown[] = [];
    fixture.componentInstance.cellsChange.subscribe((batch) =>
      events.push([fixture.componentInstance.rows()[0], batch]),
    );
    key('x');
    key('Enter');
    const input = root.querySelector('input')!;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(root.querySelector('[role=status]')!.id);
    key('Escape');
    expect(active().textContent?.trim()).toBe('10');
    key('2');
    key('Tab');
    expect(events).toEqual([
      [{ id: 0, name: 'Milk', price: 2 }, [{ row: 0, column: 'price', previous: 10, value: 2 }]],
    ]);
    expect(active().textContent?.trim()).toBe('Milk');
  });

  it('keeps native clipboard handling in editors and batches cut, fill and paste', () => {
    const { fixture, root, active, key } = setup();
    const batches: unknown[] = [];
    fixture.componentInstance.cellsChange.subscribe((batch) => batches.push(batch));
    let data = '';
    function send(type: string) {
      const event = Object.assign(new Event(type, { bubbles: true, cancelable: true }), {
        clipboardData: {
          types: ['text/plain'],
          getData: () => data,
          setData: (_: string, text: string) => (data = text),
        },
      });
      root.ownerDocument.activeElement!.dispatchEvent(event);
      fixture.detectChanges();
      return event.defaultPrevented;
    }
    key('ArrowRight');
    key('ArrowDown', { shiftKey: true });
    expect(send('cut')).toBe(true);
    expect(data).toBe('Milk\nMilk');
    expect(active().textContent?.trim()).toBe('');
    data = 'Tea';
    send('paste');
    expect(active().textContent?.trim()).toBe('Tea');
    expect(batches).toHaveLength(2);
    key('Escape');
    key('Home');
    data = 'bad\t"Tea\t2"\textra';
    send('paste');
    expect(root.querySelector('[role=status]')?.textContent).toContain('Skipped: 2 cells');
    expect(batches).toHaveLength(3);
    key('Enter');
    expect(send('paste')).toBe(false);
    key('Escape');
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();
    data = '999';
    send('paste');
    expect(batches).toHaveLength(3);
    expect(active().getAttribute('aria-readonly')).toBe('true');
  });
  it('commits composition on blur and rolls back invalid edits on blur', () => {
    const { fixture, root, active, key } = setup();
    key('Process');
    const field = root.querySelector('input')!;
    field.value = '42';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    key('Enter', { isComposing: true });
    expect(root.ownerDocument.activeElement).toBe(field);
    field.blur();
    fixture.detectChanges();
    expect(active().textContent?.trim()).toBe('42');
    active().focus();
    key('x');
    root.querySelector('input')!.blur();
    fixture.detectChanges();
    expect(active().textContent?.trim()).toBe('42');
  });

  it('keeps invalid date drafts and commits the date picker value as ISO', () => {
    const { fixture, root, active, key } = setup();
    fixture.componentRef.setInput('columns', [{ key: 'date', type: 'date', label: 'Date' }]);
    fixture.componentRef.setInput('rows', [{ id: 1, date: '2026-12-31' }]);
    fixture.detectChanges();
    active().focus();
    key('1');
    const input = root.querySelector('vd-date-picker input') as HTMLInputElement;
    expect(input.value).toBe('1');
    input.value = '02/30/2026';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    key('Enter');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(root.querySelector('[role=status]')!.id);
    input.value = '02/28/2026';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    key('Enter');
    expect(fixture.componentInstance.rows()).toEqual([{ id: 1, date: '2026-02-28' }]);
    expect(active().textContent?.trim()).toBe('02/28/2026');
  });
});
