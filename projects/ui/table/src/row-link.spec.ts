import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VD_TABLE } from '@vadem/ui/table';

@Component({
  imports: [VD_TABLE],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<table>
      <tbody>
        <tr vdRowLink>
          <td>Invoice</td>
          <td><a href="#first">First</a><a href="#second">Second</a></td>
        </tr>
      </tbody>
    </table>
    <p>Outside</p>`,
})
class Host {}

describe('VdRowLink', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const row = root.querySelector('tr')!;
    const cell = row.cells[0];
    const clicks: string[] = [];
    root.addEventListener('click', (event) => {
      if (event.target instanceof HTMLAnchorElement) {
        event.preventDefault();
        clicks.push(event.target.hash);
      }
    });
    return { row, cell, clicks, root };
  }

  it('forwards once to the first link, keeps native semantics and tolerates missing links', () => {
    const { row, cell, clicks } = setup();
    expect(row.classList.contains('vd-table__row-link')).toBe(true);
    expect(row.matches('[role],[tabindex],[aria-label]')).toBe(false);
    cell.click();
    row.querySelectorAll('a')[1].click();
    expect(clicks).toEqual(['#first', '#second']);
    row.cells[1].remove();
    cell.click();
    expect(clicks).toHaveLength(2);
  });

  it('ignores handled, modified and non-primary clicks', () => {
    const { cell, clicks } = setup();
    for (const init of [
      { ctrlKey: true },
      { metaKey: true },
      { shiftKey: true },
      { altKey: true },
      { button: 1 },
      { button: 2 },
    ]) {
      cell.dispatchEvent(new MouseEvent('click', { bubbles: true, ...init }));
    }
    cell.addEventListener('click', (event) => event.preventDefault());
    cell.click();
    expect(clicks).toEqual([]);
  });

  it('ignores controls and their descendants', () => {
    const { cell, clicks } = setup();
    cell.innerHTML =
      '<a></a><button></button><input type="checkbox"><select></select><textarea></textarea><label></label><summary></summary><div role="menu"></div><div contenteditable></div><div popover></div><div class="vd-combobox"></div><dialog></dialog>';
    for (const control of Array.from(cell.children)) {
      const target = control.matches('input,select,textarea')
        ? (control as HTMLElement)
        : control.appendChild(document.createElement('span'));
      target.click();
    }
    expect(cell.querySelector('input')!.checked).toBe(true);
    expect(clicks).toEqual([]);
  });

  it('ignores only a non-collapsed selection intersecting this row', () => {
    const { cell, clicks, root } = setup();
    const selection = document.getSelection()!;
    selection.selectAllChildren(cell);
    cell.click();
    expect(clicks).toEqual([]);
    selection.collapseToStart();
    cell.click();
    selection.selectAllChildren(root.querySelector('p')!);
    cell.click();
    selection.removeAllRanges();
    expect(clicks).toEqual(['#first', '#first']);
  });
});
