import { ChangeDetectionStrategy, Component } from '@angular/core';
import { VdButton } from '@vadem/ui/button';
import { VdIcon } from '@vadem/ui/icon';
import { VD_ITEM_LIST } from '@vadem/ui/item-list';
import { VD_MENU } from '@vadem/ui/menu';
import { VD_TAB_BAR } from '@vadem/ui/tab-bar';

@Component({
  selector: 'demo-tab-bar',
  imports: [VD_ITEM_LIST, VD_TAB_BAR, VdButton, VdIcon, VD_MENU],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .phone {
      max-inline-size: 24rem;
      padding: 0;
    }
    .phone > p {
      padding: var(--vd-space-4);
    }
  `,
  template: `
    <header class="demo-page-head">
      <p class="vd-eyebrow">Components / Tab bar</p>
      <h1>Tab bar</h1>
      <p>
        Scroll to see the navigation stay at the bottom of the viewport. Open More for secondary
        destinations.
      </p>
    </header>
    <section class="demo-section" aria-labelledby="phone">
      <div class="demo-section__head"><h2 id="phone">Sticky navigation and central action</h2></div>
      <div class="phone demo-panel" lang="uk">
        <p>
          Доступно на картці •• 2147<br /><strong><bdi dir="ltr">12 480,00 ₴</bdi></strong>
        </p>
        <ul vdItemList divided>
          @for (payment of payments; track payment.name) {
            <li vdItem>
              <span vdItemTitle>{{ payment.name }}</span
              ><span vdItemDescription>{{ payment.date }}</span
              ><bdi vdItemEnd dir="ltr">{{ payment.amount }} ₴</bdi>
            </li>
          }
        </ul>
        <nav vdTabBar sticky aria-label="Основні розділи">
          <a vdTabBarItem href="tab-bar#phone" aria-current="page"
            ><vd-icon name="credit-card" />Картки</a
          >
          <a vdTabBarItem href="item-list#operations"><vd-icon name="activity" />Рух</a>
          <button
            vdButton
            vdTabBarAction
            variant="primary"
            iconOnly
            aria-label="Додати"
            [vdMenuTrigger]="add"
          >
            <vd-icon name="plus" />
          </button>
          <a vdTabBarItem href="page-header"><vd-icon name="users" />Клієнти</a>
          <button vdTabBarItem [vdMenuTrigger]="more"><vd-icon name="more-horizontal" />Ще</button>
        </nav>
        <div vdMenu #more="vdMenu">
          <a vdMenuItem href="item-list#notifications">Сповіщення</a>
          <a vdMenuItem href="chart">Аналітика</a>
        </div>
        <div vdMenu #add="vdMenu">
          <a vdMenuItem href="amount-input">Переказ</a>
          <a vdMenuItem href="upload-list">Документ</a>
        </div>
      </div>
    </section>
    <section class="demo-section" aria-labelledby="labels">
      <div class="demo-section__head"><h2 id="labels">Long labels</h2></div>
      <nav vdTabBar class="phone" lang="uk" aria-label="Рахунок">
        <a vdTabBarItem href="item-list" aria-current="false"
          ><vd-icon name="activity" />Історія операцій</a
        >
        <a vdTabBarItem href="tab-bar#labels" aria-current="location"
          ><vd-icon name="bell" />Сповіщення</a
        >
        <a vdTabBarItem href="page-header"><vd-icon name="user" />Налаштування профілю</a>
      </nav>
    </section>
    <section class="demo-section" aria-labelledby="rtl">
      <div class="demo-section__head"><h2 id="rtl">Right to left</h2></div>
      <nav vdTabBar class="phone" lang="ar" dir="rtl" aria-label="الحساب">
        <a vdTabBarItem href="tab-bar#rtl" aria-current="page"
          ><vd-icon name="credit-card" />بطاقات</a
        >
        <a vdTabBarItem href="item-list"><vd-icon name="activity" />الحركات</a>
        <a vdTabBarItem href="page-header"><vd-icon name="users" />العملاء</a>
      </nav>
    </section>
  `,
})
export default class TabBarPage {
  protected readonly payments = [
    { name: 'Супермаркет', date: 'Сьогодні', amount: '−480,00' },
    { name: 'Кав’ярня', date: 'Сьогодні', amount: '−85,00' },
    { name: 'Оплата інтернету', date: 'Учора', amount: '−320,00' },
    { name: 'Марія Коваль', date: 'Учора', amount: '+2 400,00' },
    { name: 'Залізничні квитки', date: '18 грудня', amount: '−742,50' },
    { name: 'Книгарня', date: '17 грудня', amount: '−396,00' },
    { name: 'Мобільний зв’язок', date: '16 грудня', amount: '−200,00' },
  ];
}
