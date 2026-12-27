import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VdIcon } from '@vadem/ui/icon';
import { vdLocaleEn, vdLocaleProvider, vdLocaleUk, type VdLocale } from '@vadem/ui/locale';
import { VdNotificationList } from './notification-list';
import type { VdNotificationItem, VdNotificationReadChange } from './core/notifications';

@Component({
  imports: [VdNotificationList, VdIcon],
  template: `
    <vd-notification-list
      [items]="items()"
      [loading]="loading()"
      (opened)="opened.push($event)"
      (readChange)="onReadChange($event)"
      (readAll)="onReadAll()"
    >
      <ng-template #vdNotificationIcon let-item>
        <vd-icon [name]="item.read ? 'mail' : 'bell'" />
      </ng-template>
    </vd-notification-list>
  `,
})
class Host {
  readonly items = signal<readonly VdNotificationItem[]>([
    {
      id: 'a',
      title: 'Transfer received',
      text: 'From Olena Koval',
      date: '2026-10-08T09:30:00Z',
      href: '#transfer',
    },
    {
      id: 'b',
      title: 'Card terms updated',
      date: new Date('2026-10-07T15:00:00Z'),
      read: true,
    },
  ]);
  readonly loading = signal(false);
  opened: VdNotificationItem[] = [];
  changes: VdNotificationReadChange[] = [];
  readAllCalls = 0;

  onReadChange(change: VdNotificationReadChange): void {
    this.changes.push(change);
    this.items.update((list) =>
      list.map((item) => (item.id === change.id ? { ...item, read: change.read } : item)),
    );
  }

  onReadAll(): void {
    this.readAllCalls++;
    this.items.update((list) => list.map((item) => ({ ...item, read: true })));
  }
}

describe('VdNotificationList', () => {
  it('renders header, single polite status, projected icons, relative time, and emits events without mutating items', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const statuses = el.querySelectorAll('[role="status"]');
    expect(statuses).toHaveLength(1);
    expect(statuses[0].textContent?.trim()).toBe('1 unread');
    expect(el.querySelectorAll('.vd-item__media vd-icon')).toHaveLength(2);
    expect(el.querySelectorAll('time.vd-relative-time')).toHaveLength(2);
    expect(el.querySelectorAll('.vd-item__unread')).toHaveLength(1);

    const link = el.querySelector<HTMLAnchorElement>('a.vd-item__link')!;
    link.addEventListener('click', (e) => e.preventDefault());
    link.click();
    expect(fixture.componentInstance.opened[0]).toBe(fixture.componentInstance.items()[0]);

    const btn = el.querySelector<HTMLButtonElement>('button.vd-item__link')!;
    btn.click();
    expect(fixture.componentInstance.opened[1]).toBe(fixture.componentInstance.items()[1]);
  });

  it('keeps focus on per-item toggle and moves focus to heading when mark-all disappears', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const toggle = el.querySelector<HTMLButtonElement>('button[vdItemEnd]')!;
    toggle.focus();
    toggle.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.changes).toEqual([{ id: 'a', read: true }]);
    expect(document.activeElement).toBe(toggle);
    expect(toggle.getAttribute('aria-label')).toBe('Mark Transfer received as unread');
    expect(el.querySelector('.vd-notification-list__all')).toBeNull();

    // Mark unread again so mark-all reappears, then activate it while focused.
    toggle.click();
    fixture.detectChanges();
    const markAll = el.querySelector<HTMLButtonElement>('.vd-notification-list__all')!;
    markAll.focus();
    markAll.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.readAllCalls).toBe(1);
    expect(el.querySelector('.vd-notification-list__all')).toBeNull();
    expect(document.activeElement).toBe(el.querySelector('.vd-notification-list__title'));
  });

  it('shows loading and empty states', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('.vd-notification-list__state')?.textContent?.trim()).toBe(
      'Loading notifications…',
    );
    expect(el.querySelector('ul')).toBeNull();
    expect(el.querySelector('.vd-notification-list__all')).toBeNull();

    fixture.componentInstance.loading.set(false);
    fixture.componentInstance.items.set([]);
    fixture.detectChanges();

    expect(el.querySelector('.vd-notification-list__state')?.textContent?.trim()).toBe(
      'No notifications.',
    );
    expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('No unread');
  });

  it('falls back to English when a custom locale omits notificationList and supports Ukrainian plurals', () => {
    const partial = { ...vdLocaleEn } as VdLocale;
    delete partial.notificationList;

    @Component({
      imports: [VdNotificationList],
      providers: [vdLocaleProvider(partial)],
      template: `<vd-notification-list [items]="items" />`,
    })
    class FallbackHost {
      items: readonly VdNotificationItem[] = [{ id: '1', title: 'One' }];
    }

    const fallback = TestBed.createComponent(FallbackHost);
    fallback.detectChanges();
    expect(fallback.nativeElement.querySelector('h2')?.textContent?.trim()).toBe('Notifications');

    @Component({
      imports: [VdNotificationList],
      providers: [vdLocaleProvider(vdLocaleUk)],
      template: `<vd-notification-list [items]="items()" />`,
    })
    class UkHost {
      readonly items = signal<readonly VdNotificationItem[]>([
        { id: '1', title: 'Один' },
        { id: '2', title: 'Два' },
        { id: '3', title: 'Три' },
      ]);
    }

    const uk = TestBed.createComponent(UkHost);
    uk.detectChanges();
    expect(uk.nativeElement.querySelector('h2')?.textContent?.trim()).toBe('Сповіщення');
    expect(uk.nativeElement.querySelector('[role="status"]')?.textContent?.trim()).toBe(
      '3 непрочитані',
    );

    uk.componentInstance.items.set([
      { id: '1', title: '1' },
      { id: '2', title: '2' },
      { id: '3', title: '3' },
      { id: '4', title: '4' },
      { id: '5', title: '5' },
    ]);
    uk.detectChanges();
    expect(uk.nativeElement.querySelector('[role="status"]')?.textContent?.trim()).toBe(
      '5 непрочитаних',
    );
  });
});
