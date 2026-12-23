import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VD_ITEM_LIST } from '@vadem/ui/item-list';
import { vdLocaleProvider, vdLocaleUk } from '@vadem/ui/locale';

@Component({
  imports: [VD_ITEM_LIST],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul vdItemList divided>
      <li vdItem unread>
        <span vdItemEnd>Today</span>
        <a vdItemTitle vdItemLink href="/">Report</a>
        <span vdItemDescription>Ready</span>
        <span vdItemMedia>PDF</span>
      </li>
      <li vdItem><button vdItemTitle vdItemLink>Details</button></li>
    </ul>
    <ol vdItemList>
      <li vdItem unread unreadLabel="New">
        <button type="submit" vdItemLink vdItemTitle>Send</button>
      </li>
    </ol>
  `,
})
class Host {}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

it('preserves native links, defaults buttons and projects slots in reading order', () => {
  const root = render();
  expect(root.querySelectorAll('[role=list]')).toHaveLength(2);
  expect(root.querySelector('ul[data-divided]')).not.toBeNull();
  expect(root.querySelector('ol[data-divided]')).toBeNull();
  const row = root.querySelector('li')!;
  expect(row.matches('[data-unread]')).toBe(true);
  expect(Array.from(row.children, (child) => child.className)).toEqual([
    'vd-item__media',
    'vd-item__text',
    'vd-item__end',
    'vd-item__unread',
  ]);
  expect(
    row.querySelector('.vd-item__text > .vd-item__title + .vd-item__description')?.textContent,
  ).toBe('Ready');
  expect(row.querySelector('a')?.hasAttribute('type')).toBe(false);
  expect(root.querySelector('ul button')?.getAttribute('type')).toBe('button');
  expect(root.querySelector('ol button')?.getAttribute('type')).toBe('submit');
  expect(root.querySelector('li + li')?.hasAttribute('data-unread')).toBe(false);
  expect(root.querySelector('li + li [role=img]')).toBeNull();
  expect(row.querySelector('[role=img]')?.getAttribute('aria-label')).toBe('Unread');
});

it('uses Ukrainian unless an unread label is provided', () => {
  TestBed.configureTestingModule({ providers: [vdLocaleProvider(vdLocaleUk)] });
  const root = render();
  expect(root.querySelector('ul [role=img]')?.getAttribute('aria-label')).toBe('Не прочитано');
  expect(root.querySelector('ol [role=img]')?.getAttribute('aria-label')).toBe('New');
});
