import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { VdBadge } from '@vadem/ui/badge';
import { VdButton } from '@vadem/ui/button';
import { VdIcon } from '@vadem/ui/icon';
import { vdLocaleProvider, vdLocaleUk, vdPlural } from '@vadem/ui/locale';
import {
  VdNotificationList,
  type VdNotificationItem,
  type VdNotificationReadChange,
} from '@vadem/ui/notification-list';
import { VD_POPOVER } from '@vadem/ui/popover';

const MINUTES = 60_000;
const HOURS = 60 * MINUTES;
const DAYS = 24 * HOURS;

function initialItems(now: number): readonly VdNotificationItem[] {
  return [
    {
      id: 'n1',
      title: 'Переказ зараховано',
      text: 'Від Марії Коваль · 2 400,00 ₴ на основну картку.',
      date: new Date(now - 4 * MINUTES),
      href: 'notification-list#states',
    },
    {
      id: 'n2',
      title: 'Підтвердіть вхід із нового пристрою',
      text: 'Firefox, Київ. Якщо це були не ви, змініть пароль у налаштуваннях безпеки.',
      date: new Date(now - 25 * MINUTES),
    },
    {
      id: 'n3',
      title: 'Оновлено умови обслуговування зарплатних карток на наступний квартал',
      text: 'Зняття готівки в банкоматах партнерів залишається без комісії.',
      date: new Date(now - 2 * HOURS),
      href: 'notification-list#states',
    },
    {
      id: 'n4',
      title: 'Виписка за місяць готова',
      text: 'PDF-документ збережено в розділі звітів.',
      date: new Date(now - 5 * HOURS),
      read: true,
    },
    {
      id: 'n5',
      title: 'Коментар до запиту #418',
      text: 'Олег Савченко додав уточнення щодо реквізитів отримувача.',
      date: new Date(now - 1 * DAYS),
      read: true,
    },
    {
      id: 'n6',
      title: 'Завершено планове оновлення',
      text: 'Усі сервіси працюють у звичайному режимі.',
      date: new Date(now - 2 * DAYS),
      read: true,
    },
    {
      id: 'n7',
      title: 'Додано нову картку до гаманця',
      text: 'Картка •• 2147 активована для безконтактної оплати.',
      date: new Date(now - 4 * DAYS),
      read: true,
    },
    {
      id: 'n8',
      title: 'Нагадування про регулярний платіж',
      text: 'Завтра о 09:00 заплановано списання 650,00 ₴.',
      date: new Date(now - 6 * DAYS),
      read: true,
    },
  ];
}

@Component({
  imports: [VdBadge, VdButton, VdIcon, VD_POPOVER, VdNotificationList],
  providers: [vdLocaleProvider(vdLocaleUk)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="demo-page-head">
      <p class="vd-eyebrow">Навігація та макет / Notification list</p>
      <h1>Notification list</h1>
      <p>
        Вміст центру сповіщень на основі Item list і Relative time. Кнопка-дзвіночок із лічильником
        та Popover збираються композицією з готових компонентів.
      </p>
    </header>
    <section class="demo-section" aria-labelledby="center">
      <div class="demo-section__head">
        <h2 id="center">Центр сповіщень у поповері</h2>
      </div>
      <div class="demo-panel demo-stack">
        <div class="demo-actions">
          <button vdButton [vdPopoverTrigger]="panel" [attr.aria-label]="bellLabel()">
            <vd-icon name="bell" />
            <span vdBadge [variant]="unreadCount() ? 'accent' : 'neutral'" slot="end">{{
              unreadCount()
            }}</span>
          </button>
          <button vdButton variant="secondary" (click)="addIncoming()">Додати сповіщення</button>
          <button vdButton variant="ghost" (click)="reset()">Скинути</button>
        </div>
        @if (lastOpened(); as title) {
          <p class="demo-token">Відкрито: {{ title }}</p>
        }
        <div vdPopover #panel="vdPopover" class="demo-notifications" aria-label="Сповіщення">
          <vd-notification-list
            [items]="items()"
            (opened)="onOpened($event)"
            (readChange)="onReadChange($event)"
            (readAll)="onReadAll()"
          >
            <ng-template #vdNotificationIcon let-item>
              <vd-icon [name]="item.href ? 'mail' : 'bell'" />
            </ng-template>
          </vd-notification-list>
        </div>
      </div>
    </section>
    <section class="demo-section" aria-labelledby="states">
      <div class="demo-section__head">
        <h2 id="states">Стани та напрямок справа наліво</h2>
      </div>
      <div class="demo-grid" style="--demo-min: 18rem">
        <div class="demo-panel">
          <vd-notification-list loading />
        </div>
        <div class="demo-panel">
          <vd-notification-list [items]="[]" />
        </div>
        <div class="demo-panel" dir="rtl" lang="ar">
          <vd-notification-list
            [items]="rtlItems()"
            (readChange)="onRtlReadChange($event)"
            (readAll)="onRtlReadAll()"
          />
        </div>
      </div>
    </section>
  `,
  styles: `
    .demo-notifications {
      --vd-popover-width: 26rem;
    }
    .demo-stack {
      display: grid;
      gap: var(--vd-space-3);
    }
  `,
})
export default class NotificationListPage {
  private readonly baseNow = Date.now();
  private nextId = 9;
  protected readonly items = signal<readonly VdNotificationItem[]>(initialItems(this.baseNow));
  protected readonly lastOpened = signal<string | null>(null);
  protected readonly unreadCount = computed(() => this.items().filter((item) => !item.read).length);
  protected readonly bellLabel = computed(() => {
    const count = this.unreadCount();
    const suffix =
      count === 0
        ? 'немає непрочитаних'
        : vdPlural('uk', count, {
            one: '# непрочитане',
            few: '# непрочитані',
            many: '# непрочитаних',
            other: '# непрочитаних',
          });
    return `Сповіщення, ${suffix}`;
  });
  protected readonly rtlItems = signal<readonly VdNotificationItem[]>([
    {
      id: 'ar-1',
      title: 'تم استلام تحويل جديد',
      text: 'من سارة حسن · ٢٬٤٠٠',
      date: new Date(this.baseNow - 10 * MINUTES),
    },
    {
      id: 'ar-2',
      title: 'تحديث إعدادات الأمان',
      text: 'تم تسجيل الدخول من جهاز جديد',
      date: new Date(this.baseNow - 3 * HOURS),
      read: true,
    },
  ]);

  protected onOpened(item: VdNotificationItem): void {
    this.lastOpened.set(item.title);
  }

  protected onReadChange(change: VdNotificationReadChange): void {
    this.items.update((list) =>
      list.map((item) => (item.id === change.id ? { ...item, read: change.read } : item)),
    );
  }

  protected onReadAll(): void {
    this.items.update((list) => list.map((item) => ({ ...item, read: true })));
  }

  protected addIncoming(): void {
    const n = this.nextId++;
    this.items.update((list) => [
      {
        id: `n${n}`,
        title: `Нове сповіщення #${n}`,
        text: 'Отримано щойно під час відкритої панелі.',
        date: new Date(),
      },
      ...list,
    ]);
  }

  protected reset(): void {
    this.items.set(initialItems(Date.now()));
    this.lastOpened.set(null);
  }

  protected onRtlReadChange(change: VdNotificationReadChange): void {
    this.rtlItems.update((list) =>
      list.map((item) => (item.id === change.id ? { ...item, read: change.read } : item)),
    );
  }

  protected onRtlReadAll(): void {
    this.rtlItems.update((list) => list.map((item) => ({ ...item, read: true })));
  }
}
