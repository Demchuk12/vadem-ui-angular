import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VD_PAGE_HEADER } from '@vadem/ui/page-header';

@Component({
  imports: [VD_PAGE_HEADER],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <header vdPageHeader>
    <div vdPageHeaderActions><button>Edit</button></div>
    <h2 vdPageHeaderTitle>Clients</h2>
    <p vdPageHeaderDescription>128 active</p>
    <small>Updated today</small>
    <span vdPageHeaderMedia>CL</span>
  </header>`,
})
class Host {}

it('keeps the native heading and extra content between media and actions', () => {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const header = root.querySelector('header.vd-page-header')!;
  const names = (el: Element) => Array.from(el.children, (child) => child.className);
  expect(names(header)).toEqual(['vd-page-header__main', 'vd-page-header__actions']);
  expect(names(header.children[0])).toEqual(['vd-page-header__media', 'vd-page-header__text']);
  expect(
    header.querySelector(
      '.vd-page-header__text > h2.vd-page-header__title + .vd-page-header__description + small',
    )?.textContent,
  ).toBe('Updated today');
});
