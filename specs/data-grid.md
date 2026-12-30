# Data grid

Status: experimental · Pattern: [APG data grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/)

## Contract

`<vd-data-grid [columns]="columns" [(rows)]="rows" rowKey="id" label="Prices" />`

Required properties are a nonempty ordered list of columns, rows, a rowKey naming a unique
stable string or number field (keep it read-only), and an accessible label. The optional
readonly flag locks the entire grid. There are no slots.

Each VdGridColumn has a string field key, label and type. Optional properties are width in px
(default 160), readonly, required, options (choice value/label string pairs) and
validate(value, row) returning an error string or null. Validation sees the row before the action.

- text preserves strings. Empty text clears to an empty string.
- number accepts decimal comma or point and grouped spaces. Numbers use the application locale.
- date stores YYYY-MM-DD and accepts ISO or the date picker's local numeric format.
- choice displays a label and accepts either label or value ignoring case.
- boolean toggles with Space and copies as TRUE/FALSE. Clear sets false.
  Empty numbers, dates and choices use null.

One action replaces the rows array and only changed row objects, then emits one cellsChange
array of { row, column, previous, value } using stable row keys and column keys. No change
emits nothing. To append, supply a new array with the additional records. For undo, save each
batch and restore previous values by row and column key in a new array.

## Interaction

Tab enters or leaves a single roving cell. Arrows move (horizontal mirrored in RTL), Home/End
go to row edges, Ctrl/Cmd+Home/End to grid edges and PageUp/PageDown move one viewport.
Shift extends from the anchor. Ctrl/Cmd+A selects all. Escape collapses. Click activates,
Shift+click or mouse/pen drag extends. Touch scrolls and tapping the active cell edits.

Enter, F2 or double click edits at the end. Typing replaces. Popup keys take precedence.
Enter commits down, Shift+Enter up, Tab and Shift+Tab traverse columns wrapping across rows.
Escape cancels. Invalid input keeps focus with a linked error. Leaving commits valid input
and discards invalid input.

Native copy/cut/paste operate on quoted TSV while a cell has focus. A scalar fills the selection,
a block starts at the active cell. Delete, Backspace and cut clear editable optional cells.
Invalid, locked and overflow destinations are skipped. A polite status reports counts.

## Anatomy and states

.vd-data-grid contains a scrolling native table with role grid, sticky column headers,
one-based row and column indices (including the header), total counts and aria-multiselectable.
The rendered window includes the active row even outside the viewport. Uniform rows truncate
long values. Cells expose aria-selected and aria-readonly. The editor exposes aria-invalid
and aria-describedby. Component tokens control row height, border, selection and focus.
