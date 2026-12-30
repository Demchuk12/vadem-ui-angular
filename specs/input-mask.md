# Input mask

Status: experimental · Pattern: native text input

## Anatomy and props

`vdMask` is a required pattern string. Each `0` accepts a decimal digit, `a` a Unicode letter
and `*` either. Backslash quotes the next character. All other characters are literal.
Use a text-like type with selection support. The directive leaves native attributes alone.

```html
<vd-field label="Телефон" hint="+38 (000) 000-00-00" error="Введіть усі цифри номера">
  <input vdInput vdMask="+38 (000) 000-00-00" type="tel" inputmode="tel" autocomplete="tel" />
</vd-field>
<input vdInput vdMask="00.00.0000" inputmode="numeric" aria-label="Дата" />
<input vdInput vdMask="0000 0000 0000 0000" inputmode="numeric" aria-label="Номер картки" />
```

## States, events and keyboard

Native editing and selection. Backspace and Delete cross separators. Typing and paste insert
at the selection, shift the suffix and discard overflow. An empty control has no prefix.
Separators appear with the next character, trailing literals on completion. Paste national
digits or include the literal country prefix; its digits also count without the plus when the
whole number is pasted (`380671234567`). No placeholder characters enter the value.
Undo and redo restore the previous value and selection. Composition commits at compositionend.

## ARIA and tokens

Inherits Input and Field verbatim. Give the format in a visible hint and use an associated label.

## Adapter notes

Import VdInput and VdInputMask from their respective entry points. The native value and form
model are formatted strings. Supply formatted strings on programmatic writes and reset when
switching formats. Use vdUnmask(value, mask) from @vadem/ui/input-mask to extract slot content.
Capture-phase input formats in place before native Angular listeners regardless of directive
order. Intermediate composition input stays local. The directive buffers composition itself,
disables the default accessor's second buffer locally and sends one input on commit.
Reactive Forms and ngModel use NG_VALIDATORS (vdMask error for incomplete or malformed non-empty
values). For Signal Forms use the schema validator
`pattern(path, /^\+38 \(\d{3}\) \d{3}-\d{2}-\d{2}$/)` for an ASCII phone number.
Use required separately. A mask checks shape only, including for dates.
