# Bulk bar

Status: experimental · Pattern: contextual selection action region

Reveals bulk actions when one or more items are selected in a table, list, or gallery.
Hides automatically when `count <= 0`, announces selection count politely, and clears on
the built-in clear button or `Escape`.

## Anatomy

```html
<div class="vd-bulk-bar" role="region" aria-label="Масові дії">
  <span class="vd-bulk-bar__count" role="status" aria-live="polite" aria-atomic="true">
    Вибрано: 3
  </span>
  <div class="vd-bulk-bar__actions">
    <button class="vd-button" type="button">Позначити оплаченим</button>
    <button class="vd-button vd-bulk-bar__clear" type="button" data-variant="ghost">
      Скасувати вибір
    </button>
  </div>
</div>
```

## Props

| Name             | Type                        | Default                          | Notes                                                 |
| ---------------- | --------------------------- | -------------------------------- | ----------------------------------------------------- |
| `count`          | `number` (required)         | —                                | Hides the bar when `<= 0`.                            |
| `label`          | `string`                    | locale: `bulkBar.label`          | `aria-label` of the landmark region.                  |
| `selectionLabel` | `(count: number) => string` | locale: `bulkBar.selectionLabel` | Live status formatter.                                |
| `clearLabel`     | `string`                    | locale: `bulkBar.clearLabel`     | Text of the built-in clear button.                    |
| `showClear`      | `boolean`                   | `true`                           | Hide if the consumer renders its own clear control.   |
| `sticky`         | `boolean`                   | `false`                          | Docks to the bottom edge with safe-area bottom inset. |

## Events

- `clear`: emitted when the user clicks the clear button or presses `Escape` inside the bar.

## Accessibility

- Uses `role="region"` with a localized accessible name (`label`).
- Selection count lives in a `role="status"` (`aria-live="polite"`, `aria-atomic="true"`) node.
- Pressing `Escape` inside the bar stops propagation and emits `clear`.
- The bar hides once the count is 0, so the consumer moves focus on `clear`, usually to the list or
  its filter.
- `@starting-style` entrance disables automatically under `prefers-reduced-motion: reduce`;
  `forced-colors: active` enforces `CanvasText` border contrast.

## Component tokens

`--vd-bulk-bar-bg`, `--vd-bulk-bar-border`, `--vd-bulk-bar-radius`.

## Adapter notes

Angular: import `VdBulkBar` from `@vadem/ui/bulk-bar`, use `<vd-bulk-bar>`.
