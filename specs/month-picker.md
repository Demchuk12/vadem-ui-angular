# Month picker

Status: experimental · Pattern: button with non-modal APG grid dialog

## Anatomy and props

`vd-month-picker` has a field button, a Popover, previous/next page buttons, a live
page heading and a grid of four rows and three columns. No slots.

- mode defaults to month (YYYY-MM). In year mode each page holds twelve years (YYYY).
- value (two-way) defaults to null. min and max are inclusive in the same format, default null.
- locale defaults to the app locale and controls short month names and full field text.
  Accessible names and empty prompts use locale.monthPicker.
- clearable (default false) adds a Clear button below the grid while there is a value: it empties the
  field, closes the dialog and returns focus. Its text is locale.monthPicker.clearLabel.
- size is sm, md (default) or lg. disabled, readonly, required and invalid default to false.

## Events and states

valueChange emits on selection or clearing (the Clear button, Delete/Backspace on the trigger). Leaving emits touch.
Disabled skips focus. Readonly keeps the value focusable and prevents editing.
Field styling reflects data-size, data-invalid and native disabled. Selection and focus
are independent. Out-of-bounds cells are aria-disabled and cannot be chosen.

## Keyboard and ARIA

Enter/Space or Alt+Down opens the named dialog on the selected period or current period,
clamped to the limits. One gridcell has tabindex zero. Horizontal arrows move one
(mirrored RTL), vertical arrows three. Home/End move to row edges. PageUp/Down move
one page. Enter/Space commit and return focus. Escape cancels. Tab is not trapped.
The grid is named by its heading. Cells expose aria-selected and full period names.
The trigger exposes expanded state, dialog association and Field descriptions. A Field label
replaces the button text as its name, so the chosen period is also part of the description.

## Component tokens

Uses Input, Popover and Calendar tokens for field, navigation, selection and focus.

## Adapter notes

VdMonthPicker from @vadem/ui/month-picker supports Reactive and Signal Forms and vd-field.
