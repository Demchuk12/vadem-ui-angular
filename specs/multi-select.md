# Multi-select

Status: experimental · Pattern: editable combobox with a multi-select listbox

Choose several existing values; type to filter and remove selected values individually.
Selection is explicit: moving the active option never changes the value.
References: [APG Listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/),
[Angular Aria Multiselect](https://angular.dev/guide/aria/multiselect) (behavior reference,
whose read-only trigger differs from this searchable field).

## Anatomy

```html
<div class="vd-multi-select" data-size="md">
  <div class="vd-multi-select__field">
    <span class="vd-multi-select__chip">
      <span class="vd-multi-select__label" title="Київ">Київ</span>
      <button type="button" class="vd-multi-select__remove" aria-label="Видалити Київ">…</button>
    </span>
    <input
      role="combobox"
      aria-autocomplete="list"
      aria-haspopup="listbox"
      aria-expanded="true"
      aria-controls="options"
      aria-activedescendant="lviv"
    />
  </div>
  <span class="vd-visually-hidden" id="summary" role="status" aria-atomic="true">Вибрано: 1</span>
  <div
    class="vd-listbox vd-multi-select__list"
    id="options"
    role="listbox"
    aria-multiselectable="true"
    popover="auto"
  >
    <div class="vd-option" role="option" id="lviv" aria-selected="false">Львів</div>
  </div>
</div>
```

## Props

| Name                             | Type                        | Default                      | Notes                                                 |
| -------------------------------- | --------------------------- | ---------------------------- | ----------------------------------------------------- |
| `value`                          | `T[]`                       | `[]`                         | Two-way selection, unique keys in selection order.    |
| `size`                           | `'sm' \| 'md' \| 'lg'`      | `md`                         | Same field sizing as Select; wraps when necessary.    |
| `placeholder`                    | `string`                    | `''`                         | Search hint; never replaces a label.                  |
| `disabled`                       | `boolean`                   | `false`                      | Disables input and removal buttons, closes the popup. |
| `invalid`, `touched`, `required` |                             |                              | Same displayed-validity contract as Select.           |
| `emptyText`                      | `string`                    | `select.emptyText`           | Text when no option matches; localize.                |
| `removeLabel`                    | `(label: string) => string` | `multiSelect.removeLabel`    | Localized name for each remove button.                |
| `selectionLabel`                 | `(count: number) => string` | `multiSelect.selectionLabel` | Localized live selection summary.                     |
| `aria-label`, `aria-labelledby`  | `string`                    |                              | Forwarded to the input. A field label is preferred.   |

Options share Select's `value`, `label`, and `disabled` contract. Explicit `label` is recommended
for dynamic or rich option content. A disabled option cannot be toggled or removed by the user;
the consumer may still replace the value. Missing options never clear the selection.

## Typed values and chip labels

Status: experimental.

`T` defaults to string. Numbers, booleans and objects are supported. The optional
`compareWith(a: T, b: T): boolean` defaults to strict equality and governs matching,
deduplication, toggling and removal. Null only equals null and bypasses the comparator.
The first occurrence of each value determines chip order.

Chip text comes from the rendered option, then the label remembered when the user picked
the option, then the optional `labelFor(value: T): string`, then the string or numeric
value itself. Supply `labelFor` for externally selected objects or booleans that might
have no rendered option.

## Remote search

Status: experimental.

`remote` (default false) disables local filtering. As in [Combobox](select.md#remote-search---combobox),
`queryChange` emits an empty string immediately on opening without input and otherwise
emits trimmed text after 250 ms of inactivity. Consecutive repeats are suppressed while
open. Closing, disabling or destroying the control cancels pending emissions. The application
fetches options and discards stale responses. Existing results remain available during loading.

`loading` (default false) sets `aria-busy` and shows `loadingText` (locale `select.loadingText`).
An empty list also shows loading during the debounce. Otherwise `errorText`, if supplied,
takes precedence over the empty message. A separate polite status announces these messages.

## Select all and selection limit

Status: experimental.

`selectAll` (default false) prepends a row when real options are visible. It selects visible
enabled options in list order, or clears those values when all are selected. Disabled and
filtered-out values are preserved. The row uses `selectAllText` (locale `multiSelect.selectAllText`)
and exposes `aria-selected="true"` only for a nonempty, fully selected set of eligible options.

`maxSelected` is an optional number with no default limit. Bulk selection stops at the limit.
At or above it, unselected options are disabled with `aria-disabled="true"`, selected enabled
values remain removable, and the live summary includes `limitLabel(limit: number)`
(locale `multiSelect.limitLabel`). Application writes above the limit are retained.

## Creating values

Status: experimental.

`creatable` (default false) appends an action when trimmed text is nonempty and matches
no option label case-insensitively. Its name comes from `createLabel(text: string)`
(locale `multiSelect.createLabel`). It is hidden during composition, loading and at the limit.
Activation emits `create` with the trimmed text and clears the query. The application owns
adding the option and updating the selection.

Both action rows have `role="option"` and participate in arrow navigation, Enter and click.
Opening and typing activate the first real option, so Enter
after typing never selects all; ArrowUp reaches the bulk row.
Creation always has `aria-selected="false"`. Neither row contributes to the selection,
typeahead or the real option count. The empty message can coexist with creation.

## Events and content

`valueChange`: the complete new array after an explicit toggle or removal. Incoming form values
do not invoke the forms change callback. Default content is options with optional decorative
icons; interactive children inside an option are unsupported.

## States

| State                 | Representation                                                           |
| --------------------- | ------------------------------------------------------------------------ |
| empty selection       | Input and placeholder, no chips                                          |
| selected              | Chips; options expose `aria-selected="true"` and the existing check icon |
| active option         | `data-active`, input `aria-activedescendant`, scroll into view           |
| filtered              | Unmatched options are `hidden`; selection remains intact                 |
| no matches            | `emptyText`; creation may still be active                                |
| open                  | `data-open`, input `aria-expanded`, chevron rotation                     |
| invalid               | `data-invalid`, input `aria-invalid`, field error after touch            |
| disabled              | `data-disabled`, native disabled input and remove buttons                |
| focus / hover / press | Field ring, removal button ring / fill / press feedback                  |

## Keyboard

| Key                               | Action                                                                        |
| --------------------------------- | ----------------------------------------------------------------------------- |
| ArrowDown / ArrowUp               | Open on selected / last enabled option; when open, move without selecting.    |
| PageDown / PageUp                 | Move by ten visible options when open, skipping disabled options.             |
| Enter                             | Toggle the active option when open; keep the list open and input focused.     |
| Space / printable text            | Enter query text, including spaces; every word must match.                    |
| Home / End                        | Native caret movement.                                                        |
| Escape / Alt+ArrowUp              | Close and clear the query; keep selection and input focus.                    |
| Tab / Shift+Tab                   | Close without selecting; move through removal buttons and input in DOM order. |
| Backspace with empty query        | Remove the last selected value unless it is disabled.                         |
| Enter / Space on a removal button | Remove that value and focus the input.                                        |

Pointer option selection toggles without closing. Click on the input opens; click outside and
Escape dismiss through the Popover API. Composition Enter never selects an option.
Leaving the whole control marks it touched; moving between its input and removal buttons does not.

## ARIA contract

The input is named by the field label or explicit naming attributes. Focus stays on it while
navigating options; its active descendant references only an available visible option. The list
has `role="listbox"` and `aria-multiselectable="true"`; options are not checkbox controls.
The input description combines field hint/error and a persistent, polite live selection count.
Removal controls are native buttons with the complete option label in their accessible name.
Free text is never implicitly committed.

## Component tokens

Field: shared `--vd-select-*` tokens. Chips: `--vd-multi-select-gap`,
`--vd-multi-select-chip-bg`, `--vd-multi-select-chip-fg`, `--vd-multi-select-chip-border`,
`--vd-multi-select-chip-radius`, `--vd-multi-select-padding-block`,
`--vd-multi-select-remove-size`, `--vd-multi-select-input-width`. Popup: shared `--vd-listbox-*`.
Themes, density, reduced motion, forced colors, and logical layout use the existing system.
CSS anchor positioning is reused on viewports `>= 40rem`; a centered bounded popup is the
fallback when unsupported. Below `40rem`, the listbox docks to the bottom edge as a
non-modal sheet (`max-block-size: min(24rem, 55dvh)`) with medium-height touch targets and
an undimmed backdrop so the search input and selected chips remain legible while filtering.

## Adapter notes

Angular: import `VdMultiSelect` and `VdOption` from `@vadem/ui/select`, use `<vd-multi-select>`.
Reuses the existing internal listbox registry, keyboard helpers, and forms/field integration.
Example:

```html
<vd-field label="Міста">
  <vd-multi-select
    [(value)]="cities"
    placeholder="Знайти місто"
    [removeLabel]="removeLabel"
    [selectionLabel]="selectionLabel"
  >
    <vd-option value="kyiv">Київ</vd-option>
    <vd-option value="lviv">Львів</vd-option>
  </vd-multi-select>
</vd-field>
```

Supports the array `[(value)]` model and Reactive, template, and Signal Forms. Signal Forms
uses the CVA route when an accessor is present. Form reset maps `null` to `[]`; incoming
duplicates are normalized.
For required array selection in Signal Forms, use `required(path)` for required metadata plus
`minLength(path, 1)` to reject an empty array: the current Signal Forms required validator
does not treat `[]` as empty. Reactive Forms `Validators.required` does reject empty arrays.
DOM setup is browser-only through render hooks. React/Vue can reuse the plain CSS and pure
selection helpers, rendering the same markup with idiomatic controlled-value APIs.

## Shared list lifecycle

Multi-select shares the disabled/open-list and active-option repair behavior described in
[Select & Combobox](select.md#dynamic-options-and-form-updates). Its existing multiple-value
and query/reset contracts remain specific to Multi-select.

## Long lists

Status: experimental

For more than about 200 options, pass `[items]` as a readonly array of
`VdSelectItem<T = string>` from `@vadem/ui/select`. Each entry has `value: T`, `label: string`
and optional `disabled: boolean`. Replace the array to update results. Use either items or
projected options. Groups and icons require projected options.

Rows use one line with ellipsis and a measured uniform height. Browser find sees only rendered
rows. The list renders the viewport with overscan and keeps the active row mounted separately
when scrolled out of view. Focus stays on the combobox and
the keyboard works as with projected options. A value keeps its row, and stays active, when the
array is replaced. `aria-posinset` and `aria-setsize` describe the
filtered data, including disabled rows.
The “Select all” and “Create” actions stay outside the numbered set and omit both attributes.
Above 200 selected values in items mode the field shows the localized selection count to avoid
mounting thousands of remove buttons. Deselect through the list or Backspace as usual.
