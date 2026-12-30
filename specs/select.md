# Select & Combobox

Status: stable · Pattern: [APG Select-Only Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/),
[APG Combobox with List Autocomplete](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/)

Focus stays on the combobox element (button / input); the active option is exposed with
`aria-activedescendant`. The listbox is a `popover="auto"` (Escape and light dismiss from the
platform), anchored under the field with CSS anchor positioning (flips up when needed).

## Anatomy

```html
<div class="vd-select" data-size="md" [data-open] [data-invalid] [data-disabled]>
  <button
    class="vd-select__trigger"
    role="combobox"
    aria-haspopup="listbox"
    aria-expanded="true"
    aria-controls="lb"
    aria-activedescendant="opt-2"
  >
    <!-- optional [slot=start] content, e.g. the selected option's icon -->
    <span class="vd-select__value" [data-placeholder]>Київ</span>
    <svg class="vd-select__chevron" />
  </button>
  <div class="vd-listbox" id="lb" role="listbox" popover="auto">
    <div class="vd-option" role="option" id="opt-2" aria-selected="true" data-active>
      <span class="vd-option__label">Київ</span><svg class="vd-option__check" />
    </div>
    <p class="vd-listbox__empty">Нічого не знайдено</p>
    <!-- when nothing is visible -->
  </div>
</div>

<!-- combobox: the field is an input group -->
<div class="vd-combobox">
  <div class="vd-combobox__field">
    <svg /><input class="vd-combobox__input" role="combobox" aria-autocomplete="list" ... /><svg
      class="vd-select__chevron"
    />
  </div>
  <div class="vd-listbox" ...>...</div>
</div>
```

## Props (both)

| Name                               | Type                   | Default                    | Notes                                                      |
| ---------------------------------- | ---------------------- | -------------------------- | ---------------------------------------------------------- |
| `value`                            | `T \| null`            | `null`                     | Two-way selection.                                         |
| `placeholder`                      | `string`               | `''`                       |                                                            |
| `size`                             | `'sm' \| 'md' \| 'lg'` | `md`                       | Matches input/button heights.                              |
| `disabled`                         | `boolean`              | `false`                    | Also from forms.                                           |
| `invalid` / `touched` / `required` |                        |                            | Same contract as input (shown after touch).                |
| `emptyText`                        | `string`               | locale: `select.emptyText` | Override only when application-specific wording is needed. |

Option: `value` (required), `disabled`, `label` (text for trigger/typeahead/filter; defaults to
text content). Content may include icons.

Select content with `slot="start"` is projected into the trigger before the value, not into the
listbox. The application binds it to the current value, for example to keep the selected option's
icon visible when the list is closed. It is decorative: the trigger's name comes from the label.

## Typed values

Status: experimental.

The value type `T` defaults to string. Options may also hold numbers (including zero),
booleans (including false), and objects. The optional `compareWith(a: T, b: T): boolean`
defaults to strict equality. It governs selection and matching a remembered remote label.
Null only equals null and never reaches the comparator. A null option represents no selection
and supplies its own label whenever the value is null. Without it the placeholder applies.

Picking a different value emits `valueChange` with the new value. Picking an equal value
closes the list without replacing the existing value or emitting a change.

## Keyboard - select

| Key                                         | Closed                                 | Open                                 |
| ------------------------------------------- | -------------------------------------- | ------------------------------------ |
| `ArrowDown` / `ArrowUp` / `Enter` / `Space` | open on the selected (or first) option | move / choose                        |
| `Home` / `End`                              | open on first / last                   | first / last                         |
| `PageUp` / `PageDown`                       | -                                      | +-10                                 |
| printable                                   | open on the typeahead match            | typeahead                            |
| `Enter` / `Space` / `Alt+ArrowUp`           | -                                      | choose active, close                 |
| `Tab`                                       | -                                      | choose active, close, focus moves on |
| `Escape`                                    | -                                      | close, value unchanged               |

## Keyboard - combobox

In local mode, typing filters (every word must match, case/diacritic-insensitive: "кам'ян под" finds
"Кам'янець-Подільський") and makes the first match active. `ArrowDown`/`ArrowUp` open or move,
`Enter` chooses, `Escape` closes and restores the selected label, `Home`/`End` move the caret.
Keys pressed during an IME composition are left to the input. In both controls the `Escape` that
closes the list does not reach a parent bar or panel.
Free text never becomes the value: on blur the input shows the selected option again.
`Tab` closes without choosing the active match and preserves normal focus movement;
`Alt+ArrowUp` chooses the active match and closes. This differs from Select, where `Tab`
commits the active option.

## Dynamic options and form updates

- Disabling an open control closes its list without choosing an option or marking an
  untouched control touched. Re-enabling it leaves the list closed until the next user action.
- If the active option is removed, hidden by filtering, or disabled, activation moves to
  the first visible enabled option. If none remains, clear `aria-activedescendant`.
  This repairs navigation only; it does not change the selected value or emit a value change.
- The consumer owns option data and the selected value. Removing the selected option does
  not silently clear that value. Outside remote mode, the label becomes unavailable until a
  matching option returns. Applications should explicitly clear or validate unavailable values
  when their domain requires it.
- A form write discards an uncommitted Combobox query and restores the selection label.
  It does not commit a match or force the list closed.

## States

| State              | Reflected as                                                |
| ------------------ | ----------------------------------------------------------- |
| open               | `data-open`, `aria-expanded`, chevron rotated, field ring   |
| active option      | `data-active` + `aria-activedescendant`; scrolled into view |
| selected           | `aria-selected="true"`, check icon, semibold                |
| disabled option    | `aria-disabled`, skipped by keys and typeahead              |
| filtered out       | option `hidden`                                             |
| empty              | `.vd-listbox__empty`                                        |
| invalid / disabled | `data-invalid` + `aria-invalid` / `data-disabled`           |

## ARIA contract

- Name: `vd-field` label (`for` -> the combobox element) or consumer `aria-label`.
- `role=combobox`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `aria-haspopup`
  (select), `aria-autocomplete="list"` (combobox) - component.
- Options are `role=option` with `aria-selected`; clicking keeps focus on the combobox.
- Required state is exposed as `aria-required` on the inner combobox element.
- Field hint/error and additional description IDs describe the inner combobox element.
- Consumer `aria-label` and `aria-labelledby` naming inputs are forwarded to the inner
  button/input, rather than left on the non-interactive wrapper.

Selected options keep their check and subtle accent fill while keyboard navigation moves
a separate inset outline. Disabled options keep their muted label. Coarse pointers use
the medium control height as the minimum option height. Unbroken labels wrap in the list.
Below `40rem`, Select presents its `popover="auto"` listbox as a bottom-attached sheet
with a subtle backdrop, top-only radius, safe-area bottom padding, medium-height touch
targets, and a plain `ease-out` slide-up (instant under `prefers-reduced-motion: reduce`),
preserving native light dismiss and keyboard/focus contracts.

## Remote search - combobox

Status: experimental.

`remote` turns off local filtering: the application searches and renders the options it received.

| Name            | Type      | Default                      | Notes                                                                   |
| --------------- | --------- | ---------------------------- | ----------------------------------------------------------------------- |
| `remote`        | `boolean` | `false`                      | Shows every rendered option. Without it nothing below changes behavior. |
| `loading`       | `boolean` | `false`                      | Loading row in the list, `aria-busy`. Existing options stay.            |
| `errorText`     | `string`  | -                            | Error row in the list. Replaces the empty text.                         |
| `selectedLabel` | `string`  | -                            | Label of the current value while its option is not rendered.            |
| `loadingText`   | `string`  | locale: `select.loadingText` |                                                                         |

`queryChange` emits the trimmed text 250ms after the last keystroke, and an empty string at once when
the list opens without typed text. It does not repeat the previous query while the list stays open.
While that text waits and the list has no options, the list already reads as loading.
Closing, disabling or destroying the control cancels a pending emission.
Requests, their cancellation and dropping stale answers belong to the application.

Picking an option remembers its label, so the field keeps it after the options change. Loading, error
and empty rows are announced through one polite live region and are not options.

## Component tokens

Field: `--vd-select-height`, `--vd-select-padding-inline`, `--vd-select-font-size`,
`--vd-select-radius`, `--vd-select-bg`, `--vd-select-border(-hover)`, `--vd-select-ring`.
List: `--vd-listbox-padding`, `--vd-listbox-radius` (options are concentric),
`--vd-listbox-max-height`.

## Core

`@vadem/ui/keyboard`: `vdListTarget` (arrows/Home/End/Page), `VdTypeahead`,
`vdMatchesQuery`/`vdNormalize`.

## Adapter notes

Angular supports two-way model binding, ControlValueAccessor and Signal Forms.
A bare type annotation `VdSelect` defaults to `VdSelect<string>`. When a generic class is
passed as a token, TypeScript can infer `VdSelect<any>`. Use `viewChild<VdSelect>(VdSelect)`
or `inject<VdSelect>(VdSelect)` for a strictly typed string value.

Reset discards the query even when the model stays null. Reactive Forms reset clears
displayed errors via untouched state. Required validator changes are reflected after
`updateValueAndValidity()`.

Angular imports `VdSelect`, `VdCombobox`, `VdOption`, and `VdOptionGroup` from `@vadem/ui/select`;
there is no separate `@vadem/ui/combobox` entry point. Both controls expose `focus()`.
`<vd-option-group label="...">` renders `role="group"` with `aria-labelledby`, separates visible
groups with a hairline, and hides automatically when every option inside it is filtered out.

`showPopover({ source })` ties the list to its field so clicks on the field don't light-dismiss
it (ignored where unsupported; select falls back to a pressed-while-open flag). Not yet:
virtual scrolling.

## Related free-text input

Combobox chooses a supplied option value; text entry filters those options. For arbitrary
text with optional local or asynchronous suggestions, use [Autocomplete](autocomplete.md),
which preserves native text/form value and never accepts a suggestion on blur or Tab.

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
Both Select and Combobox accept the same array. Select typeahead searches the whole list.
