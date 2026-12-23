import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { VdButton } from '@vadem/ui/button';
import { VdIcon } from '@vadem/ui/icon';
import { VD_ITEM_LIST } from '@vadem/ui/item-list';
import { DemoUkrainian } from '../shell/ukrainian';

@Component({
  selector: 'demo-item-list',
  imports: [DemoUkrainian, VD_ITEM_LIST, VdButton, VdIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="demo-page-head">
      <p class="vd-eyebrow">Components / Item list</p>
      <h1>Item list</h1>
      <p>
        Open a notification from anywhere on its row or mark it as read with the separate button.
      </p>
    </header>
    <section class="demo-section" aria-labelledby="notifications">
      <div class="demo-section__head"><h2 id="notifications">Notifications</h2></div>
      <ul vdItemList class="demo-panel" lang="uk">
        <li vdItem [unread]="unread()">
          <vd-icon vdItemMedia name="bell" />
          <a vdItemTitle vdItemLink href="item-list#operations">Переказ зараховано</a>
          <span vdItemDescription>Від Марії Коваль · 10:32</span>
          <button
            vdItemEnd
            vdButton
            variant="ghost"
            iconOnly
            [attr.aria-label]="unread() ? 'Позначити як прочитане' : 'Позначити як непрочитане'"
            (click)="unread.set(!unread())"
          >
            <vd-icon [name]="unread() ? 'check' : 'mail'" />
          </button>
        </li>
        <li vdItem [unread]="!expanded()">
          <vd-icon vdItemMedia name="file" />
          <button
            vdItemTitle
            vdItemLink
            [attr.aria-expanded]="expanded()"
            (click)="expanded.set(!expanded())"
          >
            Оновлено умови обслуговування зарплатних карток
          </button>
          <span vdItemDescription>{{
            expanded()
              ? 'З 1 січня зняття готівки в банкоматах партнерів без комісії.'
              : 'Учора · 18:04'
          }}</span>
        </li>
      </ul>
    </section>
    <section class="demo-section" aria-labelledby="operations">
      <div class="demo-section__head"><h2 id="operations">Recent operations</h2></div>
      <ol vdItemList divided lang="uk" class="demo-panel">
        <li vdItem>
          <vd-icon vdItemMedia name="arrow-down" /><a
            vdItemTitle
            vdItemLink
            aria-current="true"
            href="item-list#notifications"
            >Марія Коваль</a
          ><span vdItemDescription>Переказ · 10:32</span><bdi vdItemEnd dir="ltr">+2 400,00 ₴</bdi>
        </li>
        <li vdItem>
          <vd-icon vdItemMedia name="credit-card" /><span vdItemTitle>Продукти</span
          ><span vdItemDescription>Картка •• 2147 · Учора</span
          ><bdi vdItemEnd dir="ltr">−480,00 ₴</bdi>
        </li>
      </ol>
    </section>
    <section class="demo-section" aria-labelledby="rtl">
      <div class="demo-section__head"><h2 id="rtl">Right to left</h2></div>
      <ul vdItemList class="demo-panel" dir="rtl" lang="ar">
        <li vdItem unread unreadLabel="غير مقروء">
          <vd-icon vdItemMedia name="mail" /><span vdItemTitle>وصل تحويل جديد</span
          ><span vdItemEnd>١٠:٣٢</span>
        </li>
      </ul>
    </section>
  `,
})
export default class ItemListPage {
  protected readonly unread = signal(true);
  protected readonly expanded = signal(false);
}
