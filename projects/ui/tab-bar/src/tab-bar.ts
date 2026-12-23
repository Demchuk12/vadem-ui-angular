import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  input,
  inject,
  ElementRef,
  HostAttributeToken,
} from '@angular/core';

/**
 * Bottom navigation of a phone screen. Spec: specs/tab-bar.md
 *
 *     <nav vdTabBar sticky aria-label="Main">
 *       <a vdTabBarItem href="/" aria-current="page"><vd-icon name="activity" />Overview</a>
 *     </nav>
 */
@Directive({
  selector: 'nav[vdTabBar]',
  host: { class: 'vd-tab-bar', '[attr.data-sticky]': 'sticky() ? "" : null' },
})
export class VdTabBar {
  readonly sticky = input(false, { transform: booleanAttribute });
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `<ng-content select="vd-icon" /><span class="vd-tab-bar__label"><ng-content /></span>`,
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'a[vdTabBarItem], button[vdTabBarItem]',
  host: { class: 'vd-tab-bar__item', '[attr.type]': 'type' },
})
export class VdTabBarItem {
  protected readonly type =
    inject(new HostAttributeToken('type'), { optional: true }) ??
    (inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'BUTTON'
      ? 'button'
      : null);
}

@Directive({ selector: 'button[vdTabBarAction]', host: { class: 'vd-tab-bar__action' } })
export class VdTabBarAction {}

export const VD_TAB_BAR = [VdTabBar, VdTabBarItem, VdTabBarAction] as const;
