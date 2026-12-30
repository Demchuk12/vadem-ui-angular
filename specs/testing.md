# Testing

Status: experimental · Pattern: role- and ARIA-based screen test helpers (framework-agnostic)

Helpers for testing screens built from Vadem components without coupling tests to internal markup,
`.vd-*` CSS classes, or `vd-*` element tag names. Designed to run identically in unit tests
(Vitest or Jest with jsdom) and in real browser pages.

## API

Entry point: `@vadem/ui/testing`. No `@angular/*` imports, no test-runner dependency, and no
global side effects on import.

### `vdInstallDomStubs(document?: Document): () => void`

Installs minimal stand-ins for browser APIs missing in jsdom:

- Popover API on `HTMLElement.prototype` and `Element.prototype`: `showPopover`, `hidePopover`,
  `togglePopover` (with cancelable `beforetoggle` on open and `toggle` events), `matches(':popover-open')`,
  and `scrollIntoView`.
- Dialog API on `HTMLDialogElement.prototype`: `showModal`, `show`, `close` (with the `open`
  attribute, `returnValue`, and the `close` event).

Existing native implementations are left untouched, so calling `vdInstallDomStubs()` in a real
browser is a no-op. Returns a cleanup function that restores the previous property descriptors.

### `vdTesting(root: ParentNode, options?: VdTestingOptions): VdTesting`

Creates handles scoped to `root`. `options.settle` runs and is awaited after every action
(in Angular tests, pass `() => fixture.whenStable()`). When omitted, it waits one macrotask.

Every finder accepts an accessible name (`string`, compared after trimming and collapsing
whitespace, or `RegExp`), runs synchronously, and throws an `Error` naming what was searched for
and listing all candidate names when zero or more than one element matches.

| Method              | Covers                                             | Handle methods                                                           |
| ------------------- | -------------------------------------------------- | ------------------------------------------------------------------------ |
| `select(name)`      | `VdSelect`, `VdCombobox`                           | `value()`, `disabled()`, `invalid()`, `options()`, `choose(option)`      |
| `multiSelect(name)` | `VdMultiSelect`                                    | `values()`, `disabled()`, `invalid()`, `options()`, `toggle(option)`     |
| `menu(triggerName)` | `VdMenu`, submenus, checkbox/radio items           | `items()`, `choose(item, ...submenuItems)`                               |
| `dialog(name?)`     | `VdDialog`, `VdAlertDialog`, `VdDialogs`           | `element`, `text()`, `click(buttonName)`, `close()` (Escape), `within()` |
| `tabs(name)`        | `VdTabs` (automatic and manual)                    | `selected()`, `list()`, `select(tab)`                                    |
| `field(label)`      | Native controls inside `vd-field`                  | `value()`, `fill(text)`, `hint()`, `errors()`, `invalid()`, `disabled()` |
| `table(name?)`      | `VdTable` (`caption`, `aria-label`, scroll region) | `columns()`, `rows()`, `sort(column)`                                    |
| `toasts()`          | `VdToasterOutlet` (whole document)                 | returns visible toast texts, oldest first                                |

Exported types: `VdTesting`, `VdTestingOptions`, `VdSelectHandle`, `VdMultiSelectHandle`,
`VdMenuHandle`, `VdDialogHandle`, `VdTabsHandle`, `VdFieldHandle`, `VdTableHandle`.

## Behavior and constraints

- **Discovery:** Elements are located by ARIA roles, attributes, and native HTML semantics only.
  Hidden elements (`hidden`, `aria-hidden="true"`, `inert`, closed `<dialog>`) are ignored.
- **Accessible names:** Resolved in order from `aria-labelledby`, `aria-label`, `<label>` elements
  (and `<caption>` or an enclosing single-table `role="region"` for tables), then visible text
  excluding `aria-hidden="true"` subtrees. A menu item's shortcut is part of its name: `"Edit E"`,
  or match it with `/^Edit/`.
- **User actions:** Helpers dispatch pointer, mouse, focus, input, change, and keyboard events.
  Interacting with a disabled control, option, menu item, tab, or button throws.
- **Locale-independent:** No localized strings appear in the implementation; helpers work with
  both `uk` and `en` locales.
- **Field error/hint boundary:** `vd-field` exposes errors via `aria-describedby` rather than
  `aria-errormessage`. While `aria-invalid="true"`, `errors()` reads `aria-describedby` and
  `hint()` returns `''` (unless `aria-errormessage` is present). If a control is marked
  `aria-invalid="true"` with only a hint and no error (or with Signal Forms before touch),
  pure ARIA attributes alone cannot distinguish a hint from an error.

## Adapter notes

Core: `projects/ui/testing/src/core/` (plain TypeScript, no `@angular/*` imports). Works with any
framework adapter that renders the same WAI-ARIA contracts.
