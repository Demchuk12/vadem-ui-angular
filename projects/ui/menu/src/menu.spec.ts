import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VD_MENU } from '@vadem/ui/menu';
import { installFakePopover } from '../../test-utils/fake-popover';

@Component({
  imports: [VD_MENU],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button class="trigger" [vdMenuTrigger]="menu">Дії</button>
    <div vdMenu #menu="vdMenu">
      <button vdMenuItem (click)="last.set('edit')">Редагувати</button>
      <button vdMenuItem [disabled]="true" (click)="last.set('archive')">Архівувати</button>
      <button vdMenuItem (click)="last.set('dup')">Дублювати</button>
      <hr vdMenuSeparator />
      <button vdMenuItem variant="danger" (click)="last.set('del')">Видалити</button>
      <a vdMenuItem disabled href="#help" (click)="last.set('help')">Допомога</a>
    </div>
  `,
})
class Host {
  readonly last = signal('');
}

describe('VdMenu', () => {
  beforeAll(installFakePopover);
  afterEach(() => document.body.replaceChildren());

  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const trigger = root.querySelector<HTMLButtonElement>('.trigger')!;
    const menu = root.querySelector<HTMLElement>('[role=menu]')!;
    const items = Array.from(menu.querySelectorAll<HTMLElement>('[role=menuitem]'));
    const key = (el: Element, k: string) =>
      el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    return { fixture, host: fixture.componentInstance, trigger, menu, items, key };
  }

  it('wires menu button ARIA', async () => {
    const { trigger, menu } = await setup();
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-controls')).toBe(menu.id);
    expect(menu.getAttribute('aria-labelledby')).toBe(trigger.id);
  });

  it('ArrowDown opens on the first item; arrows loop and skip disabled', async () => {
    const { trigger, items, key, fixture } = await setup();
    key(trigger, 'ArrowDown');
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(items[0]);
    key(items[0], 'ArrowDown');
    expect(document.activeElement).toBe(items[2]);
    key(items[2], 'ArrowDown');
    expect(document.activeElement).toBe(items[3]);
    key(items[3], 'ArrowDown');
    expect(document.activeElement).toBe(items[0]);
  });

  it('ArrowUp opens on the last item; typeahead jumps', async () => {
    const { trigger, items, key } = await setup();
    key(trigger, 'ArrowUp');
    expect(document.activeElement).toBe(items[3]);
    key(items[3], 'д');
    expect(document.activeElement).toBe(items[2]);
  });

  it('activating an item runs it, closes, and returns focus', async () => {
    const { trigger, items, menu, key, host, fixture } = await setup();
    key(trigger, 'Enter');
    let openDuringClick = false;
    items[2].addEventListener('click', () => (openDuringClick = menu.matches(':popover-open')));
    items[2].click();
    expect(openDuringClick).toBe(true);
    fixture.detectChanges();
    expect(host.last()).toBe('dup');
    expect(menu.matches(':popover-open')).toBe(false);
    expect(document.activeElement).toBe(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it.each([1, 4])('blocks handlers and default actions on disabled item %i', async (index) => {
    const { trigger, items, menu, host } = await setup();
    trigger.click();
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    items[index].dispatchEvent(click);
    expect(host.last()).toBe('');
    expect(click.defaultPrevented).toBe(true);
    expect(menu.matches(':popover-open')).toBe(true);
  });

  it('Escape closes and returns focus; disabled items do nothing', async () => {
    const { trigger, items, menu, key, host } = await setup();
    key(trigger, 'ArrowDown');
    items[1].click();
    expect(menu.matches(':popover-open')).toBe(true);
    expect(host.last()).toBe('');
    key(items[0], 'Escape');
    expect(menu.matches(':popover-open')).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });
});

@Component({
  imports: [VD_MENU],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button [vdMenuTrigger]="root">Open</button>
    <div vdMenu #root="vdMenu">
      <button vdMenuItem [vdSubmenuTrigger]="child">More</button>
      <div vdMenu #child="vdMenu">
        <button vdMenuItem [vdSubmenuTrigger]="deep">Nested</button>
        <div vdMenu #deep="vdMenu"><button vdMenuItem>Leaf</button></div>
      </div>
      <button vdMenuItemCheckbox [(checked)]="checked">Visible</button>
      <div vdMenuRadioGroup label="Order" [(value)]="value">
        <button vdMenuItemRadio value="a" disabled (click)="blocked.set(true)">Alpha</button>
        <button vdMenuItemRadio value="b" [closeOnSelect]="false">Beta</button>
      </div>
    </div>
  `,
})
class Tree {
  readonly checked = signal(false);
  readonly blocked = signal(false);
  readonly value = signal<string | null>(null);
}

describe('nested menus', () => {
  beforeAll(installFakePopover);
  async function setup() {
    const fixture = TestBed.createComponent(Tree);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const [trigger, more, nested, leaf, check, alpha, beta] = el.querySelectorAll('button');
    const [root, child, deep] = el.querySelectorAll('[role=menu]');
    const key = (key: string) =>
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
    trigger.click();
    return {
      fixture,
      host: fixture.componentInstance,
      trigger,
      more,
      nested,
      leaf,
      check,
      alpha,
      beta,
      root,
      child,
      deep,
      key,
    };
  }
  it('navigates each level independently and closes the entire tree on leaf activation', async () => {
    const { key, trigger, more, check, nested, leaf, root, child, deep } = await setup();
    key('ArrowDown');
    expect(document.activeElement).toBe(check);
    key('Home');
    expect(document.activeElement).toBe(more);
    key('ArrowRight');
    expect(document.activeElement).toBe(nested);
    key(' ');
    expect(document.activeElement).toBe(leaf);
    key('Escape');
    expect(document.activeElement).toBe(nested);
    expect(child.matches(':popover-open')).toBe(true);
    key('Enter');
    leaf.click();
    for (const menu of [root, child, deep]) expect(menu.matches(':popover-open')).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });
  it('mirrors arrows in RTL and closes every level on Tab', async () => {
    const { key, more, nested, child, deep, root } = await setup();
    for (const menu of [root, child, deep]) (menu as HTMLElement).style.direction = 'rtl';
    key('ArrowLeft');
    expect(document.activeElement).toBe(nested);
    key('ArrowRight');
    expect(document.activeElement).toBe(more);
    key('ArrowLeft');
    key('ArrowLeft');
    expect(deep.matches(':popover-open')).toBe(true);
    expect(key('Tab')).toBe(true);
    for (const menu of [root, child, deep]) expect(menu.matches(':popover-open')).toBe(false);
  });

  it('delays hover, tolerates crossing a sibling and ignores touch movement', async () => {
    const { more, check, nested, child } = await setup();
    const move = (item: HTMLElement, pointerType = 'mouse') =>
      item.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType }));
    vi.useFakeTimers();
    try {
      move(more, 'touch');
      vi.advanceTimersByTime(500);
      expect(child.matches(':popover-open')).toBe(false);
      move(more);
      expect(child.matches(':popover-open')).toBe(false);
      vi.advanceTimersByTime(200);
      expect(child.matches(':popover-open')).toBe(true);
      move(check);
      vi.advanceTimersByTime(100);
      move(nested);
      vi.advanceTimersByTime(400);
      expect(child.matches(':popover-open')).toBe(true);
      move(check);
      vi.advanceTimersByTime(400);
      expect(child.matches(':popover-open')).toBe(false);
      expect(document.activeElement).toBe(check);
    } finally {
      vi.useRealTimers();
    }
  });

  it('skips disabled choices, toggles on Space and respects closeOnSelect', async () => {
    const { key, host, fixture, check, alpha, beta, root } = await setup();
    expect(check.getAttribute('role')).toBe('menuitemcheckbox');
    expect(beta.getAttribute('role')).toBe('menuitemradio');
    const disabledClick = new MouseEvent('click', { bubbles: true, cancelable: true });
    alpha.dispatchEvent(disabledClick);
    expect(disabledClick.defaultPrevented).toBe(true);
    expect(host.blocked()).toBe(false);
    expect(host.value()).toBeNull();
    key('v');
    expect(document.activeElement).toBe(check);
    key(' ');
    fixture.detectChanges();
    expect(check.getAttribute('aria-checked')).toBe('true');
    expect(host.checked()).toBe(true);
    key('ArrowDown');
    expect(document.activeElement).toBe(beta);
    key('Enter');
    expect(host.value()).toBe('b');
    expect(root.matches(':popover-open')).toBe(true);
    check.click();
    expect(host.checked()).toBe(false);
    expect(root.matches(':popover-open')).toBe(false);
  });
});
