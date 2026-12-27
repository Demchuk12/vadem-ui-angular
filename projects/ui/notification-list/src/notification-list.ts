import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  TemplateRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { VdButton } from '@vadem/ui/button';
import { vdUniqueId } from '@vadem/ui/field';
import { VdIcon } from '@vadem/ui/icon';
import { VD_ITEM_LIST } from '@vadem/ui/item-list';
import { VD_LOCALE, vdLocaleEn } from '@vadem/ui/locale';
import { VdRelativeTime } from '@vadem/ui/relative-time';
import {
  type VdNotificationItem,
  type VdNotificationReadChange,
  vdNotificationRows,
  vdUnreadCount,
} from './core/notifications';

/**
 * Controlled notification center list on Item list. Spec: specs/notification-list.md
 */
@Component({
  selector: 'vd-notification-list',
  imports: [NgTemplateOutlet, VD_ITEM_LIST, VdButton, VdIcon, VdRelativeTime],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'vd-notification-list',
    '[attr.data-loading]': 'loading() ? "" : null',
  },
  template: `
    <div class="vd-notification-list__header">
      <div class="vd-notification-list__heading">
        <h2 #heading class="vd-notification-list__title" [id]="titleId" tabindex="-1">
          {{ t.title }}
        </h2>
        <span class="vd-notification-list__count" role="status">{{
          loading() ? '' : t.unreadText(unreadCount())
        }}</span>
      </div>
      @if (canMarkAll()) {
        <button
          #markAllBtn
          vdButton
          variant="ghost"
          size="sm"
          class="vd-notification-list__all"
          (focus)="onMarkAllFocus()"
          (blur)="onMarkAllBlur()"
          (click)="onReadAll()"
        >
          {{ t.markAllReadLabel }}
        </button>
      }
    </div>
    @if (loading()) {
      <p class="vd-notification-list__state" aria-busy="true">{{ t.loadingText }}</p>
    } @else if (!rows().length) {
      <p class="vd-notification-list__state">{{ t.emptyText }}</p>
    } @else {
      <ul
        vdItemList
        divided
        class="vd-notification-list__list"
        tabindex="0"
        [attr.aria-labelledby]="titleId"
      >
        @for (row of rows(); track row.item.id) {
          <li vdItem [unread]="row.unread">
            @if (icon(); as tpl) {
              <span vdItemMedia>
                <ng-container *ngTemplateOutlet="tpl; context: { $implicit: row.item }" />
              </span>
            }
            @if (row.item.href) {
              <a vdItemTitle vdItemLink [href]="row.item.href" (click)="opened.emit(row.item)">{{
                row.item.title
              }}</a>
            } @else {
              <button type="button" vdItemTitle vdItemLink (click)="opened.emit(row.item)">
                {{ row.item.title }}
              </button>
            }
            @if (row.item.text) {
              <span vdItemDescription>{{ row.item.text }}</span>
            }
            @if (row.time !== null) {
              <time
                class="vd-notification-list__time"
                [vdRelativeTime]="row.time"
                [now]="now()"
              ></time>
            }
            <button
              vdItemEnd
              vdButton
              variant="ghost"
              size="sm"
              iconOnly
              [attr.aria-label]="
                row.unread ? t.markReadLabel(row.item.title) : t.markUnreadLabel(row.item.title)
              "
              (click)="readChange.emit({ id: row.item.id, read: row.unread })"
            >
              <vd-icon [name]="row.unread ? 'check' : 'mail'" />
            </button>
          </li>
        }
      </ul>
    }
  `,
})
export class VdNotificationList {
  readonly items = input<readonly VdNotificationItem[]>([]);
  readonly loading = input(false, { transform: booleanAttribute });
  readonly opened = output<VdNotificationItem>();
  readonly readChange = output<VdNotificationReadChange>();
  readonly readAll = output<void>();

  protected readonly icon =
    contentChild<TemplateRef<{ $implicit: VdNotificationItem }>>('vdNotificationIcon');
  protected readonly t = inject(VD_LOCALE).notificationList ?? vdLocaleEn.notificationList!;
  protected readonly titleId = vdUniqueId('vd-notification-list-title');
  protected readonly rows = computed(() => vdNotificationRows(this.items()));
  protected readonly unreadCount = computed(() => vdUnreadCount(this.items()));
  protected readonly canMarkAll = computed(() => !this.loading() && this.unreadCount() > 0);
  protected readonly now = computed(() => {
    this.items();
    return Date.now();
  });

  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private readonly markAllBtn = viewChild<ElementRef<HTMLButtonElement>>('markAllBtn');
  private readonly doc = inject(DOCUMENT);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private markAllFocused = false;

  constructor() {
    afterRenderEffect(() => {
      if (!this.markAllBtn() && this.markAllFocused) {
        this.markAllFocused = false;
        if (!this.host.contains(this.doc.activeElement)) {
          this.heading().nativeElement.focus();
        }
      }
    });
  }

  protected onMarkAllFocus(): void {
    this.markAllFocused = true;
  }

  protected onMarkAllBlur(): void {
    // Chromium also fires blur while the focused button is being removed.
    if (this.canMarkAll()) this.markAllFocused = false;
  }

  protected onReadAll(): void {
    if (this.doc.activeElement === this.markAllBtn()?.nativeElement) {
      this.markAllFocused = true;
    }
    this.readAll.emit();
  }
}
