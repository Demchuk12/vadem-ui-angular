# Amount input

Status: experimental · Pattern: native `<input type="text" inputmode="decimal">`

A money or quantity field that reads numbers the way people type them (`1 234,5`, `1,234.50`) and
shows them grouped for the active locale. The value is a number in major units (hryvnias, not
kopiykas); storing minor units is the application's job. For counters with steps use Number input.

## Anatomy

```html
<vd-amount-input class="vd-amount-input" data-size="md">
  <div class="vd-input-group vd-amount-input__group">
    <input class="vd-input" type="text" inputmode="decimal" autocomplete="off" data-size="md" />
    <span class="vd-amount-input__currency" dir="ltr" aria-hidden="true">₴</span>
  </div>
  <p class="vd-amount-input__error" id="…">…</p>
</vd-amount-input>
```

## Props

| Name                                          | Type                   | Default                          | Notes                                                                                              |
| --------------------------------------------- | ---------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------- |
| `value`                                       | `number \| null`       | `null`                           | Two-way. Major units. `null` when empty or unreadable.                                             |
| `currency`                                    | `string`               | -                                | ISO 4217 code. Shows the locale's narrow symbol after the text; an unknown code is shown as typed. |
| `locale`                                      | `string`               | application locale               | Grouping and decimal mark.                                                                         |
| `fractionDigits`                              | `number`               | currency's own, otherwise 2      | Maximum decimals (`JPY` 0, `UAH` 2). With a currency, a fractional amount shows all of them.       |
| `minValue`, `maxValue`                        | `number \| null`       | `null`                           | Inclusive. Named so because Signal Forms reserves `min`/`max`.                                     |
| `size`                                        | `sm \| md \| lg`       | `md`                             | 32 / 40 / 48px.                                                                                    |
| `disabled`, `readonly`, `invalid`, `required` | `boolean`              | `false`                          |                                                                                                    |
| `touched`                                     | `boolean \| undefined` | `undefined`                      | `false` hides `invalid` until the field was visited.                                               |
| `placeholder`                                 | `string`               | `''`                             |                                                                                                    |
| `aria-label`, `aria-labelledby`               | `string`               | -                                | Only without a field label. Move to the input.                                                     |
| `errorLabel`                                  | `string`               | locale: `amountInput.errorLabel` | Text that is not an amount.                                                                        |
| `rangeLabel`                                  | `(min, max) => string` | locale: `amountInput.rangeLabel` | Receives formatted bounds or `null`.                                                               |

## Events

| Name          | Payload          | When                                       |
| ------------- | ---------------- | ------------------------------------------ |
| `valueChange` | `number \| null` | While typing, each time the number changes |
| `touch`       | -                | Focus leaves the field                     |

## Reading text

- Spaces (also no-break and thin), apostrophes and the field's own currency symbol or code are
  ignored. Another currency is an error: `100 USD` is not 100 hryvnias.
- `-`, `−` and `–` in front mean a negative number.
- With both a dot and a comma, the last one is the decimal mark, whatever the locale.
- A mark that repeats only groups: `1.234.567`.
- One mark that is not the locale's decimal mark, before exactly three digits, groups: `1.234` is
  1234 in Ukrainian. When three or more decimals are allowed, or the whole part is zero (`0.125`), it
  is the decimal mark.
- More decimals than allowed is an error. The field never rounds what a person typed.
- Numbers too large to keep their decimals exactly are an error.

## States

| State    | Reflected as                                                                       |
| -------- | ---------------------------------------------------------------------------------- |
| focus    | Text stays exactly as typed; nothing is reformatted under the caret                |
| blurred  | Grouped text: `1 234,50`                                                           |
| error    | `data-invalid`, `aria-invalid`, a visible message after blur; the typed text stays |
| range    | Same, with the range message; the value keeps the number                           |
| readonly | `data-readonly`; can be focused and copied                                         |
| disabled | `data-disabled`                                                                    |

A value set from outside replaces the text, also while the field has focus. It hides the messages, and
so does a form reset (`touched` goes back to `false`).

## Keyboard

Native text editing. `Enter` formats the text and keeps native form submission.

## ARIA contract

- The input takes its name from the field label or `aria-label`.
- The currency symbol is hidden; name the currency in the label or hint when it matters.
- `aria-describedby` joins the field hint or error and the component's own message.
- `inputmode` is `decimal`, or `text` when `minValue` is negative, because the iOS decimal keypad has
  no minus.

## Component tokens

`--vd-amount-input-currency-fg` → color-text-muted; `--vd-amount-input-error-fg` → color-danger-text.
Heights, borders and focus come from Input. Digits are tabular; text aligns to the start.

## Adapter notes

Angular: `VdAmountInput` from `@vadem/ui/amount-input`. Implements `FormValueControl<number | null>`,
which also works with Reactive and Template forms. Unreadable text is a `parse` error of kind
`amount`. The parser lives in `core/` without framework imports.
