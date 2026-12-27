import {
  accessibleName,
  byId,
  findSingle,
  isDisabled,
  isHidden,
  normalizeText,
  ownerDoc,
  textWithoutHidden,
} from './name';

export interface VdTestingOptions {
  settle?: () => unknown | Promise<unknown>;
}

export interface VdSelectHandle {
  value(): string;
  disabled(): boolean;
  invalid(): boolean;
  options(): Promise<string[]>;
  choose(option: string | RegExp): Promise<void>;
}

export interface VdMultiSelectHandle {
  values(): string[];
  disabled(): boolean;
  invalid(): boolean;
  options(): Promise<string[]>;
  toggle(option: string | RegExp): Promise<void>;
}

export interface VdMenuHandle {
  items(): Promise<string[]>;
  choose(item: string | RegExp, ...submenuItems: (string | RegExp)[]): Promise<void>;
}

export interface VdDialogHandle {
  readonly element: HTMLElement;
  text(): string;
  click(buttonName: string | RegExp): Promise<void>;
  close(): Promise<void>;
  within(): VdTesting;
}

export interface VdTabsHandle {
  selected(): string;
  list(): string[];
  select(tab: string | RegExp): Promise<void>;
}

export interface VdFieldHandle {
  value(): string;
  fill(text: string): Promise<void>;
  hint(): string;
  errors(): string;
  invalid(): boolean;
  disabled(): boolean;
}

export interface VdTableHandle {
  columns(): string[];
  rows(): string[][];
  sort(column: string | RegExp): Promise<void>;
}

export interface VdTesting {
  select(name: string | RegExp): VdSelectHandle;
  multiSelect(name: string | RegExp): VdMultiSelectHandle;
  menu(triggerName: string | RegExp): VdMenuHandle;
  dialog(name?: string | RegExp): VdDialogHandle;
  tabs(name: string | RegExp): VdTabsHandle;
  field(label: string | RegExp): VdFieldHandle;
  table(name?: string | RegExp): VdTableHandle;
  toasts(): string[];
}

type NativeField = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const MENU_ITEM_SELECTOR = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]';
const NATIVE_FIELD_SELECTOR =
  'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([role="combobox"]), textarea:not([role="combobox"]), select:not([role="combobox"])';

function viewOf(node: Node): typeof globalThis {
  return (ownerDoc(node)?.defaultView ?? globalThis) as typeof globalThis;
}

function dispatchPointerDown(el: HTMLElement): void {
  const view = viewOf(el);
  const Ctor = view.PointerEvent ?? view.MouseEvent;
  el.dispatchEvent(new Ctor('pointerdown', { bubbles: true, cancelable: true }));
}

function dispatchKeydown(el: HTMLElement, key: string): KeyboardEvent {
  const view = viewOf(el);
  const event = new view.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  el.dispatchEvent(event);
  return event;
}

function clickElement(el: HTMLElement): void {
  const view = viewOf(el);
  el.dispatchEvent(new view.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
  el.click();
}

function assertEnabled(kind: string, el: Element): void {
  if (isDisabled(el)) {
    throw new Error(`${kind} "${accessibleName(el)}" is disabled.`);
  }
}

function controlledElement(el: Element): HTMLElement | null {
  const id = el.getAttribute('aria-controls');
  return id ? byId(el, id) : null;
}

function isSelfHidden(el: Element): boolean {
  return el.hasAttribute('hidden') || el.getAttribute('aria-hidden') === 'true';
}

function queryVisible<T extends Element>(root: ParentNode, selector: string): T[] {
  return Array.from(root.querySelectorAll<T>(selector)).filter((el) => !isHidden(el));
}

function listOptions(listbox: HTMLElement): HTMLElement[] {
  return Array.from(listbox.querySelectorAll<HTMLElement>('[role="option"]')).filter(
    (opt) => !isSelfHidden(opt),
  );
}

function directMenuItems(menu: HTMLElement): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>(MENU_ITEM_SELECTOR)).filter(
    (item) => item.closest('[role="menu"]') === menu && !isSelfHidden(item),
  );
}

function describedText(el: Element, attr: 'aria-describedby' | 'aria-errormessage'): string {
  const ids = el.getAttribute(attr);
  if (!ids) return '';
  const parts = ids
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => {
      const ref = byId(el, id);
      return ref && !isHidden(ref) ? normalizeText(textWithoutHidden(ref)) : '';
    })
    .filter(Boolean);
  return normalizeText(parts.join(' '));
}

function tableName(table: HTMLTableElement): string {
  const own = accessibleName(table);
  if (own) return own;
  const region = table.closest('[role="region"]');
  if (region && region.querySelectorAll('table').length === 1) {
    return accessibleName(region);
  }
  return '';
}

function headerCells(table: HTMLTableElement): HTMLTableCellElement[] {
  let source: HTMLTableCellElement[] = [];
  if (table.tHead) {
    source = Array.from(table.tHead.querySelectorAll<HTMLTableCellElement>('th'));
  } else if (table.rows[0]) {
    source = Array.from(table.rows[0].cells).filter((cell) => cell.tagName === 'TH');
  }
  return source.filter((cell) => !isSelfHidden(cell));
}

function headerLabel(th: HTMLTableCellElement): string {
  const text = normalizeText(textWithoutHidden(th));
  if (text) return text;
  const ariaLabel = th.getAttribute('aria-label');
  return ariaLabel ? normalizeText(ariaLabel) : '';
}

function isOpenDialog(el: Element): boolean {
  if (el.tagName === 'DIALOG') return el.hasAttribute('open');
  if (el.hasAttribute('hidden') || el.getAttribute('aria-hidden') === 'true') return false;
  if (el.hasAttribute('popover')) {
    try {
      return el.matches(':popover-open');
    } catch {
      return false;
    }
  }
  return true;
}

function collectOpenDialogs(root: ParentNode): HTMLElement[] {
  const selector = 'dialog[open], [role="dialog"], [role="alertdialog"]';
  const result = new Set<HTMLElement>();
  const addFrom = (container: ParentNode | null | undefined) => {
    if (!container) return;
    for (const el of container.querySelectorAll<HTMLElement>(selector)) {
      if (isOpenDialog(el)) result.add(el);
    }
  };
  addFrom(root);
  const body = ownerDoc(root)?.body;
  if (body && body !== root) addFrom(body);
  return [...result];
}

function defaultSettle(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * Creates role- and ARIA-based test handles scoped to `root`. Works in jsdom and real browsers.
 */
export function vdTesting(root: ParentNode, options?: VdTestingOptions): VdTesting {
  const settle = async (): Promise<void> => {
    await (options?.settle ? options.settle() : defaultSettle());
  };

  const comboboxes = (multi: boolean): HTMLElement[] =>
    Array.from(root.querySelectorAll<HTMLElement>('[role="combobox"]')).filter((el) => {
      if (isHidden(el)) return false;
      const listbox = controlledElement(el);
      if (!listbox || listbox.getAttribute('role') !== 'listbox') return false;
      const isMulti = listbox.getAttribute('aria-multiselectable') === 'true';
      return isMulti === multi;
    });

  const openCombobox = async (el: HTMLElement): Promise<boolean> => {
    const wasOpen = el.getAttribute('aria-expanded') === 'true';
    if (!wasOpen) {
      el.focus();
      dispatchPointerDown(el);
      el.click();
      await settle();
    }
    return wasOpen;
  };

  const closeCombobox = async (el: HTMLElement): Promise<void> => {
    if (el.getAttribute('aria-expanded') === 'true') {
      dispatchKeydown(el, 'Escape');
      await settle();
    }
  };

  const listOf = (el: HTMLElement): HTMLElement[] => {
    const listbox = controlledElement(el);
    return listbox ? listOptions(listbox) : [];
  };

  const comboboxHandle = (kind: string, el: HTMLElement) => ({
    disabled: () => isDisabled(el),
    invalid: () => el.getAttribute('aria-invalid') === 'true',
    async options(): Promise<string[]> {
      assertEnabled(kind, el);
      const wasOpen = await openCombobox(el);
      const names = listOf(el).map(accessibleName);
      if (!wasOpen) await closeCombobox(el);
      return names;
    },
    async pick(option: string | RegExp): Promise<void> {
      assertEnabled(kind, el);
      const wasOpen = await openCombobox(el);
      try {
        const target = findSingle('option', listOf(el), accessibleName, option);
        assertEnabled('Option', target);
        clickElement(target);
        await settle();
      } finally {
        if (!wasOpen) await closeCombobox(el);
      }
    },
  });

  return {
    select(name: string | RegExp): VdSelectHandle {
      const el = findSingle('select', comboboxes(false), accessibleName, name);
      const { pick, ...handle } = comboboxHandle('Select', el);

      return {
        ...handle,
        value(): string {
          if (el.tagName === 'INPUT') {
            return normalizeText((el as HTMLInputElement).value);
          }
          const listbox = controlledElement(el);
          const selected = listbox?.querySelector('[role="option"][aria-selected="true"]');
          if (!selected) return '';
          return normalizeText(textWithoutHidden(el));
        },
        choose: pick,
      };
    },

    multiSelect(name: string | RegExp): VdMultiSelectHandle {
      const el = findSingle('multi-select', comboboxes(true), accessibleName, name);
      const { pick, ...handle } = comboboxHandle('Multi-select', el);

      return {
        ...handle,
        values(): string[] {
          const field = el.parentElement;
          if (!field) return [];
          const labels: string[] = [];
          for (const btn of field.querySelectorAll('button')) {
            if (btn.parentElement && btn.parentElement !== field) {
              const label = normalizeText(textWithoutHidden(btn.parentElement));
              if (label) labels.push(label);
            }
          }
          return labels;
        },
        toggle: pick,
      };
    },

    menu(triggerName: string | RegExp): VdMenuHandle {
      const visible = queryVisible<HTMLElement>(root, '[aria-haspopup="menu"]');
      const triggers = visible.filter((el) => !el.closest('[role="menu"]'));
      const trigger = findSingle('menu trigger', triggers, accessibleName, triggerName);

      const getPanel = (opener: HTMLElement): HTMLElement => {
        const panel = controlledElement(opener);
        if (!panel || panel.getAttribute('role') !== 'menu') {
          throw new Error(`Menu trigger "${accessibleName(opener)}" has no associated menu.`);
        }
        return panel;
      };

      const closeMenuTree = async (panel: HTMLElement): Promise<void> => {
        dispatchKeydown(panel, 'Tab');
        await settle();
      };

      return {
        async items(): Promise<string[]> {
          assertEnabled('Menu trigger', trigger);
          const panel = getPanel(trigger);
          const wasOpen = trigger.getAttribute('aria-expanded') === 'true';
          if (!wasOpen) {
            dispatchPointerDown(trigger);
            trigger.click();
            await settle();
          }
          try {
            return directMenuItems(panel).map((item) => accessibleName(item));
          } finally {
            if (!wasOpen && trigger.getAttribute('aria-expanded') === 'true') {
              dispatchKeydown(panel, 'Escape');
              await settle();
            }
          }
        },
        async choose(item: string | RegExp, ...submenuItems: (string | RegExp)[]): Promise<void> {
          assertEnabled('Menu trigger', trigger);
          const rootPanel = getPanel(trigger);
          if (trigger.getAttribute('aria-expanded') !== 'true') {
            dispatchPointerDown(trigger);
            trigger.click();
            await settle();
          }

          const path = [item, ...submenuItems];
          let currentPanel = rootPanel;

          for (let i = 0; i < path.length; i++) {
            const isLeaf = i === path.length - 1;
            let matched: HTMLElement;
            try {
              matched = findSingle(
                'menu item',
                directMenuItems(currentPanel),
                accessibleName,
                path[i],
              );
              assertEnabled('Menu item', matched);
              if (!isLeaf && matched.getAttribute('aria-haspopup') !== 'menu') {
                throw new Error(`Menu item "${accessibleName(matched)}" does not open a submenu.`);
              }
            } catch (error) {
              await closeMenuTree(currentPanel);
              throw error;
            }

            if (!isLeaf) {
              if (matched.getAttribute('aria-expanded') !== 'true') {
                dispatchPointerDown(matched);
                matched.click();
                await settle();
              }
              currentPanel = getPanel(matched);
            } else {
              matched.click();
              await settle();
            }
          }
        },
      };
    },

    dialog(name?: string | RegExp): VdDialogHandle {
      const dialogEl = findSingle('dialog', collectOpenDialogs(root), accessibleName, name);

      return {
        element: dialogEl,
        text(): string {
          return normalizeText(textWithoutHidden(dialogEl));
        },
        async click(buttonName: string | RegExp): Promise<void> {
          const buttons = queryVisible<HTMLElement>(dialogEl, 'button, [role="button"]');
          const btn = findSingle('button', buttons, accessibleName, buttonName);
          assertEnabled('Button', btn);
          btn.click();
          await settle();
        },
        async close(): Promise<void> {
          const doc = ownerDoc(dialogEl);
          const active = doc?.activeElement;
          const target =
            active && active.nodeType === 1 && dialogEl.contains(active)
              ? (active as HTMLElement)
              : dialogEl;
          const keydown = dispatchKeydown(target, 'Escape');
          if (
            dialogEl.tagName === 'DIALOG' &&
            dialogEl.hasAttribute('open') &&
            !keydown.defaultPrevented &&
            dialogEl.getAttribute('closedby') !== 'none'
          ) {
            const EventCtor = viewOf(dialogEl).Event ?? Event;
            const cancel = new EventCtor('cancel', { cancelable: true });
            dialogEl.dispatchEvent(cancel);
            if (!cancel.defaultPrevented && dialogEl.hasAttribute('open')) {
              (dialogEl as HTMLDialogElement).close('');
            }
          }
          await settle();
        },
        within(): VdTesting {
          return vdTesting(dialogEl, options);
        },
      };
    },

    tabs(name: string | RegExp): VdTabsHandle {
      const lists = queryVisible<HTMLElement>(root, '[role="tablist"]');
      const tablist = findSingle('tablist', lists, accessibleName, name);

      const getTabs = (): HTMLElement[] =>
        Array.from(tablist.querySelectorAll<HTMLElement>('[role="tab"]')).filter(
          (tab) => tab.closest('[role="tablist"]') === tablist && !isHidden(tab),
        );

      return {
        selected(): string {
          const active = getTabs().find((tab) => tab.getAttribute('aria-selected') === 'true');
          return active ? accessibleName(active) : '';
        },
        list(): string[] {
          return getTabs().map((tab) => accessibleName(tab));
        },
        async select(tab: string | RegExp): Promise<void> {
          const target = findSingle('tab', getTabs(), accessibleName, tab);
          assertEnabled('Tab', target);
          target.focus();
          target.click();
          await settle();
        },
      };
    },

    field(label: string | RegExp): VdFieldHandle {
      const controls = queryVisible<HTMLElement>(root, NATIVE_FIELD_SELECTOR);
      const control = findSingle('field', controls, accessibleName, label) as NativeField;

      return {
        value(): string {
          return control.value;
        },
        async fill(text: string): Promise<void> {
          assertEnabled('Field', control);
          const doc = ownerDoc(control);
          const view = viewOf(control);
          const FocusCtor = view.FocusEvent ?? view.Event;
          const EventCtor = view.Event;

          const wasFocused = doc?.activeElement === control;
          control.focus();
          if (!wasFocused && doc?.activeElement !== control) {
            control.dispatchEvent(new FocusCtor('focus'));
            control.dispatchEvent(new FocusCtor('focusin', { bubbles: true }));
          }

          control.value = text;
          control.dispatchEvent(new EventCtor('input', { bubbles: true }));
          control.dispatchEvent(new EventCtor('change', { bubbles: true }));

          const isFocused = doc?.activeElement === control;
          control.blur();
          if (!isFocused) {
            control.dispatchEvent(new FocusCtor('blur'));
            control.dispatchEvent(new FocusCtor('focusout', { bubbles: true }));
          }

          await settle();
        },
        hint(): string {
          if (control.hasAttribute('aria-errormessage')) {
            return describedText(control, 'aria-describedby');
          }
          if (control.getAttribute('aria-invalid') === 'true') return '';
          return describedText(control, 'aria-describedby');
        },
        errors(): string {
          if (control.hasAttribute('aria-errormessage')) {
            return describedText(control, 'aria-errormessage');
          }
          if (control.getAttribute('aria-invalid') !== 'true') return '';
          return describedText(control, 'aria-describedby');
        },
        invalid(): boolean {
          return control.getAttribute('aria-invalid') === 'true';
        },
        disabled(): boolean {
          return isDisabled(control);
        },
      };
    },

    table(name?: string | RegExp): VdTableHandle {
      const tables = queryVisible<HTMLTableElement>(root, 'table');
      const tableEl = findSingle('table', tables, tableName, name);

      return {
        columns(): string[] {
          return headerCells(tableEl).map(headerLabel);
        },
        rows(): string[][] {
          const result: string[][] = [];
          for (const tbody of Array.from(tableEl.tBodies)) {
            if (isHidden(tbody)) continue;
            for (const row of Array.from(tbody.rows)) {
              if (isSelfHidden(row)) continue;
              const cells = Array.from(row.cells)
                .filter((cell) => !isSelfHidden(cell))
                .map((cell) => normalizeText(textWithoutHidden(cell)));
              result.push(cells);
            }
          }
          return result;
        },
        async sort(column: string | RegExp): Promise<void> {
          const th = findSingle('column', headerCells(tableEl), headerLabel, column);
          const button = th.querySelector<HTMLButtonElement>('button');
          if (!button) {
            throw new Error(`Column "${headerLabel(th)}" is not sortable.`);
          }
          assertEnabled('Column sort button', button);
          button.click();
          await settle();
        },
      };
    },

    toasts(): string[] {
      const doc = ownerDoc(root);
      const scope: ParentNode = doc ?? root;
      const selector = '[role="region"][popover="manual"] [aria-live] > li';
      const skipButtons = { skip: (el: Element) => el.tagName === 'BUTTON' };
      const visible = queryVisible<HTMLElement>(scope, selector);
      const items = visible.filter((li) => li.getAttribute('data-state') !== 'leaving');
      return items.map((li) => normalizeText(textWithoutHidden(li, skipButtons))).filter(Boolean);
    },
  };
}
