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
import { vdTexts } from '@vadem/ui/locale';

/**
 * Rows of records on a native list. Spec: specs/item-list.md
 *
 *     <ul vdItemList>
 *       <li vdItem unread><a vdItemTitle vdItemLink href="…">Transfer received</a></li>
 *     </ul>
 */
@Directive({
  selector: 'ul[vdItemList], ol[vdItemList]',
  host: { class: 'vd-item-list', role: 'list', '[attr.data-divided]': 'divided() ? "" : null' },
})
export class VdItemList {
  readonly divided = input(false, { transform: booleanAttribute });
}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'li[vdItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'vd-item', '[attr.data-unread]': 'unread() ? "" : null' },
  template: `
    <ng-content select="[vdItemMedia]" />
    <div class="vd-item__text"><ng-content /></div>
    <ng-content select="[vdItemEnd]" />
    @if (unread()) {
      <span class="vd-item__unread" role="img" [attr.aria-label]="t().unreadLabel"></span>
    }
  `,
})
export class VdItem {
  readonly unread = input(false, { transform: booleanAttribute });
  readonly unreadLabel = input<string>();
  protected readonly t = vdTexts('itemList', { unreadLabel: this.unreadLabel });
}

/** The row's one link or button; its target covers the whole row. */
@Directive({
  selector: 'a[vdItemLink], button[vdItemLink]',
  host: { class: 'vd-item__link', '[attr.type]': 'type' },
})
export class VdItemLink {
  protected readonly type =
    inject(new HostAttributeToken('type'), { optional: true }) ??
    (inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'BUTTON'
      ? 'button'
      : null);
}

@Directive({ selector: '[vdItemMedia]', host: { class: 'vd-item__media' } })
export class VdItemMedia {}

@Directive({ selector: '[vdItemTitle]', host: { class: 'vd-item__title' } })
export class VdItemTitle {}

@Directive({ selector: '[vdItemDescription]', host: { class: 'vd-item__description' } })
export class VdItemDescription {}

@Directive({ selector: '[vdItemEnd]', host: { class: 'vd-item__end' } })
export class VdItemEnd {}

export const VD_ITEM_LIST = [
  VdItemList,
  VdItem,
  VdItemMedia,
  VdItemTitle,
  VdItemDescription,
  VdItemEnd,
  VdItemLink,
] as const;
