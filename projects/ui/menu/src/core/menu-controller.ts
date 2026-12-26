/**
 * Framework-agnostic menu button (APG): trigger + `popover="auto"` menu. Focus moves into the
 * menu (roving focus over items), arrows loop, typeahead jumps, activation or Escape closes and
 * returns focus to the trigger, Tab closes and lets focus move on.
 */
import { VdTypeahead, vdListTarget } from '@vadem/ui/keyboard';

export interface VdMenuControllerOptions {
  submenu?: boolean;
  items(): HTMLElement[];
  onOpenChange?(open: boolean): void;
  /** Where focus returns on close; defaults to the trigger (context menus return to the opener). */
  returnFocusTo?(): HTMLElement | null;
}

export const MENU_ITEM = '[role=menuitem], [role=menuitemcheckbox], [role=menuitemradio]';
const panels = new WeakMap<Element, VdMenuController>();
const submenus = new WeakMap<Element, VdMenuController>();

function isDisabled(el: HTMLElement): boolean {
  return el.getAttribute('aria-disabled') === 'true' || (el as HTMLButtonElement).disabled;
}

export class VdMenuController {
  private readonly typeahead = new VdTypeahead();
  private returnFocus = false;
  private child?: VdMenuController;
  private hoverTimer?: ReturnType<typeof setTimeout>;
  private hovered?: HTMLElement;
  private spaceItem?: HTMLElement;
  private pointerX?: number;
  /** Light dismiss closes on pointerdown over the trigger; the click must not reopen. */
  private wasOpen = false;

  private get parent(): VdMenuController | undefined {
    const panel = this.options.submenu && this.trigger.closest('[role=menu]');
    return panel ? panels.get(panel) : undefined;
  }

  private get root(): VdMenuController {
    return this.parent?.root ?? this;
  }

  private get rtl(): boolean {
    return this.menu.ownerDocument.defaultView?.getComputedStyle(this.menu).direction === 'rtl';
  }
  constructor(
    private readonly trigger: HTMLElement,
    private readonly menu: HTMLElement,
    private readonly options: VdMenuControllerOptions,
  ) {
    panels.set(menu, this);
    if (options.submenu) submenus.set(trigger, this);
    menu.addEventListener('pointerleave', this.cancelHover);
    trigger.addEventListener('pointerdown', this.onTriggerPointerDown);
    trigger.addEventListener('click', this.onTriggerClick);
    trigger.addEventListener('keydown', this.onTriggerKeydown);
    menu.addEventListener('keydown', this.onMenuKeydown);
    menu.addEventListener('click', this.onMenuClick, true);
    menu.addEventListener('click', this.onMenuClick);
    menu.addEventListener('pointermove', this.onPointerMove);
    menu.addEventListener('toggle', this.onToggle);
  }

  get isOpen(): boolean {
    return this.menu.matches(':popover-open');
  }

  open(focus: 'first' | 'last' | 'none' = 'first'): void {
    const parent = this.parent;
    if (parent) {
      if (focus !== 'none') parent.cancelHover();
      if (parent.child !== this) parent.child?.close(false);
      parent.child = this;
    }
    if (!this.isOpen) {
      this.returnFocus = false;
      this.menu.showPopover({ source: this.trigger } as ShowPopoverOptions);
      this.options.onOpenChange?.(true);
    }
    if (focus === 'none') return;
    const items = this.enabledItems();
    const item = focus === 'first' ? items[0] : items.at(-1);
    (item ?? (parent ? this.menu : null))?.focus();
  }

  close(returnFocus: boolean): void {
    this.cancelHover();
    this.child?.close(false);
    if (!this.isOpen) return;
    this.returnFocus = returnFocus;
    this.menu.hidePopover();
  }

  destroy(): void {
    this.cancelHover();
    if (this.parent?.child === this) this.parent.child = undefined;
    panels.delete(this.menu);
    submenus.delete(this.trigger);
    this.menu.removeEventListener('pointerleave', this.cancelHover);
    this.trigger.removeEventListener('pointerdown', this.onTriggerPointerDown);
    this.trigger.removeEventListener('click', this.onTriggerClick);
    this.trigger.removeEventListener('keydown', this.onTriggerKeydown);
    this.menu.removeEventListener('keydown', this.onMenuKeydown);
    this.menu.removeEventListener('click', this.onMenuClick, true);
    this.menu.removeEventListener('click', this.onMenuClick);
    this.menu.removeEventListener('pointermove', this.onPointerMove);
    this.menu.removeEventListener('toggle', this.onToggle);
  }

  private enabledItems(): HTMLElement[] {
    return this.options.items().filter((i) => !isDisabled(i));
  }

  private readonly onTriggerPointerDown = () => {
    this.wasOpen = this.isOpen;
  };

  private readonly onTriggerClick = (event: MouseEvent) => {
    if (this.options.submenu && isDisabled(this.trigger)) return;
    if (this.wasOpen || this.isOpen) {
      this.wasOpen = false;
      this.close(false);
      return;
    }
    // Enter/Space are handled in keydown (and prevented), so this is a pointer click.
    this.open('first');
    event.preventDefault();
  };

  private readonly onTriggerKeydown = (event: KeyboardEvent) => {
    const { key } = event;
    if (this.options.submenu) {
      if (key === 'Enter' || key === ' ' || key === (this.rtl ? 'ArrowLeft' : 'ArrowRight')) {
        event.preventDefault();
        if (!isDisabled(this.trigger)) this.open();
      }
      return;
    }
    if (key === 'ArrowDown' || key === 'Enter' || key === ' ') {
      event.preventDefault();
      this.open('first');
    } else if (key === 'ArrowUp') {
      event.preventDefault();
      this.open('last');
    }
  };

  private readonly onMenuKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || (event.target as Element).closest('[role=menu]') !== this.menu)
      return;
    this.cancelHover();
    const items = this.options.items();
    const current = items.indexOf(event.target as HTMLElement);
    const { key } = event;

    const item = items[current];
    if (
      item?.matches('[role=menuitemcheckbox], [role=menuitemradio]') &&
      (key === ' ' || key === 'Enter')
    ) {
      event.preventDefault();
      if (!isDisabled(item)) {
        if (key === ' ') this.spaceItem = item;
        try {
          item.click();
        } finally {
          this.spaceItem = undefined;
        }
      }
      return;
    }
    if (
      key === 'Escape' ||
      ((this.options.submenu || this.child?.isOpen) &&
        key === (this.rtl ? 'ArrowRight' : 'ArrowLeft'))
    ) {
      event.preventDefault();
      if (this.child?.isOpen) this.child.close(true);
      else this.close(true);
      return;
    }
    if (key === 'Tab') {
      this.root.close(false);
      return;
    }
    const target = vdListTarget(key, current, items.map(isDisabled), { loop: true, pageSize: 10 });
    if (target !== null) {
      event.preventDefault();
      this.focusItem(items[target]);
      return;
    }
    if (VdTypeahead.accepts(event)) {
      const idx = this.typeahead.match(
        key,
        items.map((i) => i.textContent?.trim() ?? ''),
        items.map(isDisabled),
        current,
      );
      if (idx !== null) this.focusItem(items[idx]);
    }
  };

  private readonly onMenuClick = (event: MouseEvent) => {
    const item = (event.target as Element).closest<HTMLElement>(MENU_ITEM);
    if (!item || item.closest('[role=menu]') !== this.menu) return;
    if (isDisabled(item)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    // Item handlers already ran (bubbling reached the menu): close and restore focus.
    if (event.eventPhase !== Event.BUBBLING_PHASE || submenus.has(item)) return;
    if (
      this.spaceItem !== item &&
      (item.getAttribute('role') === 'menuitem' || !item.hasAttribute('data-keep-open'))
    )
      this.root.close(true);
  };

  private focusItem(item?: HTMLElement): void {
    if (this.child && this.child.trigger !== item) this.child.close(false);
    if (item && !isDisabled(item) && item !== this.menu.ownerDocument.activeElement) item.focus();
  }

  private readonly cancelHover = () => {
    clearTimeout(this.hoverTimer);
    this.hovered = undefined;
    this.pointerX = undefined;
  };

  private readonly onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    const target = event.target as Element;
    if (target.closest('[role=menu]') !== this.menu) {
      this.cancelHover();
      return;
    }
    const item = target.closest<HTMLElement>(MENU_ITEM);
    if (!item) {
      this.cancelHover();
      return;
    }
    const previousX = this.pointerX;
    this.pointerX = event.clientX;
    const child = this.child;
    const switching = child?.isOpen && child.trigger !== item;
    if (item === this.hovered) {
      if (!switching || previousX === undefined) return;
      const bounds = child.menu.getBoundingClientRect();
      const approaching =
        event.clientX < bounds.left
          ? event.clientX > previousX
          : event.clientX > bounds.right && event.clientX < previousX;
      if (!approaching) return;
    }
    clearTimeout(this.hoverTimer);
    this.hovered = item;
    const activate = () => {
      this.focusItem(item);
      const next = submenus.get(item);
      if (next && !next.isOpen && !isDisabled(item)) {
        this.hoverTimer = setTimeout(() => {
          if (this.isOpen && item.isConnected && submenus.get(item) === next && !isDisabled(item)) {
            next.open('none');
          }
        }, 150);
      }
    };
    // Allow diagonal travel across adjacent rows. Entering the child cancels the switch.
    if (switching) this.hoverTimer = setTimeout(activate, 300);
    else activate();
  };

  private readonly onToggle = (event: Event) => {
    if ((event as ToggleEvent).newState !== 'closed' || this.isOpen) return;
    this.cancelHover();
    const parent = this.parent;
    if (parent?.child === this) parent.child = undefined;
    this.typeahead.reset();
    this.options.onOpenChange?.(false);
    if (this.returnFocus) (this.options.returnFocusTo?.() ?? this.trigger).focus();
    this.returnFocus = false;
  };
}
