# Badge

Status: stable · Pattern: static text (no role)

Short status or metadata label: Manrope semibold, xs, in source casing (D140). With `dot` it
becomes a status: the block marker plus the word in the text color, no box (D141).

## Anatomy

```html
<span class="vd-badge" data-variant="success" data-dot>Активний</span>
<span class="vd-badge"><vd-icon name="check" />Перевірено</span>
```

## Props

| Name      | Type                                                                    | Default   | Notes                                                                                |
| --------- | ----------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------ |
| `variant` | `'neutral' \| 'accent' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `neutral` | Subtle fill + strong text from the status family.                                    |
| `dot`     | `boolean`                                                               | `false`   | Status style: leading block marker, no box. Success uses its text tone in dark mode. |

Labels use their natural width and wrap inside a constrained container. A status marker
aligns to the first line even for multiline labels.

One size. Works on any element (`span`, `li`, `td`...).

## States

`data-variant`, `data-dot`. Not interactive: no hover/focus. Put badges inside buttons or links
when they need to be actionable.

## ARIA contract

- Plain text; meaning must be in the text, never color alone (the dot is decorative).
- Counts that update live: the consumer adds a live region if the change matters.
- Preserve source casing. Use accent for emphasis and success for a confirmed result. A check icon can reinforce a written confirmation.

## Component tokens

`--vd-badge-bg`, `--vd-badge-fg`, `--vd-badge-border`, `--vd-badge-dot`, `--vd-badge-radius`.

## Adapter notes

Angular: `[vdBadge]` directive. React/Vue: `<Badge as="span">` rendering the same markup.
