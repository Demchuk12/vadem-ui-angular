import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  model,
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  inject,
  input,
  signal,
} from '@angular/core';
import { vdUniqueId } from '@vadem/ui/field';
import { VdIcon } from '@vadem/ui/icon';
import { MENU_ITEM, VdMenuController } from './core/menu-controller';

/** Menu panel: a `popover="auto"` with `role="menu"`. Open it with `vdMenuTrigger`. */
@Directive({
  selector: '[vdMenu]',
  exportAs: 'vdMenu',
  host: {
    class: 'vd-menu',
    role: 'menu',
    popover: 'auto',
    tabindex: '-1',
    '[id]': 'id',
    '[attr.aria-labelledby]': 'labelledBy()',
  },
})
export class VdMenu {
  readonly id = vdUniqueId('vd-menu');
  readonly el: HTMLElement = inject(ElementRef).nativeElement;
  readonly labelledBy = signal<string | null>(null);

  items(): HTMLElement[] {
    return Array.from(this.el.querySelectorAll<HTMLElement>(MENU_ITEM)).filter(
      (item) => item.closest('[role=menu]') === this.el,
    );
  }
}

/** Opens a `vdMenu`. Use on a button (works with `vdButton`). Spec: specs/menu.md */
@Directive({
  selector: 'button[vdMenuTrigger]',
  host: {
    'aria-haspopup': 'menu',
    '[attr.aria-expanded]': 'open()',
    '[attr.aria-controls]': 'vdMenuTrigger().id',
    '[attr.data-state]': 'open() ? "open" : "closed"',
  },
})
export class VdMenuTrigger {
  readonly vdMenuTrigger = input.required<VdMenu>();
  protected readonly open = signal(false);

  constructor() {
    bindTrigger(this.vdMenuTrigger, (open) => this.open.set(open), false);
  }
}

function bindTrigger(
  target: () => VdMenu,
  onOpenChange: (open: boolean) => void,
  submenu: boolean,
) {
  const el: HTMLButtonElement = inject(ElementRef).nativeElement;
  const destroyRef = inject(DestroyRef);
  afterNextRender(() => {
    const menu = target();
    if (!el.id) el.id = vdUniqueId('vd-menu-trigger');
    menu.labelledBy.set(el.id);
    const name = `--${menu.id}`;
    el.style.setProperty('anchor-name', name);
    menu.el.style.setProperty('position-anchor', name);
    const controller = new VdMenuController(el, menu.el, {
      items: () => menu.items(),
      onOpenChange,
      submenu,
    });
    destroyRef.onDestroy(() => controller.destroy());
  });
}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[vdMenuItem][vdSubmenuTrigger]',
  imports: [VdIcon],
  template: '<ng-content /><vd-icon class="vd-menu__chevron" name="chevron-right" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    'aria-haspopup': 'menu',
    '[attr.aria-expanded]': 'open()',
    '[attr.aria-controls]': 'vdSubmenuTrigger().id',
  },
})
export class VdSubmenuTrigger {
  readonly vdSubmenuTrigger = input.required<VdMenu>();
  protected readonly open = signal(false);
  constructor() {
    bindTrigger(this.vdSubmenuTrigger, (open) => this.open.set(open), true);
  }
}

export type VdMenuItemVariant = 'default' | 'danger';

@Directive({
  selector: 'button[vdMenuItem], a[vdMenuItem]',
  host: {
    class: 'vd-menu__item',
    role: 'menuitem',
    tabindex: '-1',
    '[attr.type]': 'isButton ? "button" : null',
    '[attr.data-variant]': 'variant()',
    '[attr.aria-disabled]': 'disabled() || null',
  },
})
export class VdMenuItem {
  readonly variant = input<VdMenuItemVariant>('default');
  /** Disabled items stay in the menu (discoverable) but are skipped and inert. */
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly isButton =
    (inject(ElementRef).nativeElement as HTMLElement).tagName === 'BUTTON';
}

@Directive({
  selector: '[vdMenuSeparator]',
  host: { class: 'vd-menu__separator', role: 'separator' },
})
export class VdMenuSeparator {}

/** Group heading inside a menu (mono eyebrow). Presentational. */
@Directive({
  selector: '[vdMenuLabel]',
  host: { class: 'vd-menu__label', role: 'presentation' },
})
export class VdMenuLabel {}

@Directive({
  selector: '[vdMenuRadioGroup]',
  host: { role: 'group', '[attr.aria-label]': 'label()' },
})
export class VdMenuRadioGroup {
  readonly value = model<string | null>(null);
  readonly label = input.required<string>();
}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[vdMenuItemCheckbox]',
  imports: [VdIcon],
  hostDirectives: [{ directive: VdMenuItem, inputs: ['variant', 'disabled'] }],
  template: '<vd-icon class="vd-menu__check" name="check" /><ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'menuitemcheckbox',
    '[attr.aria-checked]': 'checked()',
    '[attr.data-keep-open]': 'closeOnSelect() ? null : ""',
    '(click)': 'select()',
  },
})
export class VdMenuItemCheckbox {
  readonly closeOnSelect = input(true, { transform: booleanAttribute });
  readonly checked = model(false);
  protected select(): void {
    this.checked.update((value) => !value);
  }
}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[vdMenuItemRadio]',
  imports: [VdIcon],
  hostDirectives: [{ directive: VdMenuItem, inputs: ['variant', 'disabled'] }],
  template: '<vd-icon class="vd-menu__check" name="check" /><ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'menuitemradio',
    '[attr.aria-checked]': 'group.value() === value()',
    '[attr.data-keep-open]': 'closeOnSelect() ? null : ""',
    '(click)': 'select()',
  },
})
export class VdMenuItemRadio {
  readonly closeOnSelect = input(true, { transform: booleanAttribute });
  readonly value = input.required<string>();
  protected readonly group = inject(VdMenuRadioGroup);
  protected select(): void {
    this.group.value.set(this.value());
  }
}

export const VD_MENU = [
  VdMenu,
  VdMenuTrigger,
  VdMenuItem,
  VdMenuSeparator,
  VdMenuLabel,
  VdSubmenuTrigger,
  VdMenuItemCheckbox,
  VdMenuRadioGroup,
  VdMenuItemRadio,
] as const;
