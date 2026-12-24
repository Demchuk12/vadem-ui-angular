import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VdButton } from '@vadem/ui/button';
import { VdIcon } from '@vadem/ui/icon';
import { VD_TAB_BAR } from '@vadem/ui/tab-bar';

@Component({
  imports: [VD_TAB_BAR, VdIcon, VdButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <nav vdTabBar sticky aria-label="Main">
      <a vdTabBarItem href="/" aria-current="page"><vd-icon name="activity" />Overview</a>
      <button vdButton vdTabBarAction variant="primary" iconOnly aria-label="Add">
        <vd-icon name="plus" />
      </button>
      <button vdTabBarItem><vd-icon name="more-horizontal" />More</button>
    </nav>
    <nav vdTabBar aria-label="Other"></nav>`,
})
class Host {}

it('reflects sticky and keeps native links, labels and buttons in order', () => {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  expect(root.querySelectorAll('nav[data-sticky]')).toHaveLength(1);
  const nav = root.querySelector('nav[data-sticky]')!;
  expect(
    nav.querySelector('a[aria-current=page] > vd-icon + .vd-tab-bar__label')?.textContent,
  ).toBe('Overview');
  expect(nav.querySelector('a')?.hasAttribute('type')).toBe(false);
  expect(
    nav
      .querySelector('.vd-button.vd-tab-bar__action + button.vd-tab-bar__item')
      ?.getAttribute('type'),
  ).toBe('button');
});
