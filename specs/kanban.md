# Kanban

Status: stable · Pattern: named groups of native lists; each card has a menu button
([APG Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)) and optional pointer dragging.

A board of columns with cards that the application owns: deal pipelines, task boards.

## Props and events

| Name                                                                      | Type                                                      | Default          | Notes                                                                    |
| ------------------------------------------------------------------------- | --------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------ |
| columns                                                                   | readonly { id; title; cards: readonly { id; label }[] }[] | []               | Immutable; IDs unique across the board                                   |
| disabled                                                                  | boolean                                                   | false            | Disables every move (menus and dragging); card content stays interactive |
| label, instructions, emptyText, invalidText, upText, downText, moveToText | string                                                    | locale: kanban.* | UI copy                                                                  |
| countText                                                                 | (count) => string                                         | locale           | Spoken column size, plural-aware                                         |
| moveLabel                                                                 | (card) => string                                          | locale           | Accessible name of each card's Move button                               |
| movedText, canceledText                                                   | functions                                                 | locale           | Announcements                                                            |

`cardMove` emits `{ cardId, fromColumnId, toColumnId, fromIndex, toIndex, method: 'menu' |
'pointer' }`. `toIndex` is the card's index in the target column after the move. The board never
changes `columns`: the application applies the request (`vdKanbanApplyMove(columns, move)` returns
new columns, keeping untouched columns' identity) or ignores it to reject the move, for example
after a failed save. No-op moves are never emitted.

Templates: `ng-template[vdKanbanCard]` (context: `$implicit` card, `column`, `index`) replaces
the default card content (the label). `ng-template[vdKanbanColumnHeader]` (context: `$implicit`
column) adds content under the title, such as a total. Interactive content inside a card (links,
buttons, fields) keeps its own pointer behavior and never starts a drag.

Out of scope: swimlanes, virtualization,
vertical page auto-scroll while dragging, cross-board dragging. Hundreds of cards per board are fine; every
card renders a small menu.

## Anatomy

`vd-kanban.vd-kanban` > visually hidden instructions, `div.vd-kanban__columns` (role=group,
named by `label`, described by the instructions, horizontally scrollable) > `section.vd-kanban__column`
(named by its title) > `header.vd-kanban__header` (title, visible count with a spoken
`countText`, optional header template) + `ul.vd-kanban__cards` (role=list) > `li.vd-kanban__card`
(tabindex=-1, focus target only) with `.vd-kanban__content` and an icon-only Move button that opens
a menu: Move up, Move down, separator, "Move to" label, one item per other column (appends at the
end). A persistent `role=status` outside the columns announces moves.

## States

| State                                | Reflected as                                                                     |
| ------------------------------------ | -------------------------------------------------------------------------------- |
| idle / disabled / dragging / invalid | host `data-state`                                                                |
| dragged card                         | card `data-dragging` (dashed slot); `.vd-kanban__ghost` copy follows the pointer |
| drop position                        | `data-drop="before                                                               | after"`on the neighbouring card (a line in the gap, no geometry change) or`data-drop-target` on an empty column |
| boundary moves                       | Move up/down items `aria-disabled` at the column edges                           |
| empty column                         | `li.vd-kanban__empty` with `emptyText`                                           |
| invalid IDs                          | `invalidText`, no cards or move controls                                         |

## Keyboard and pointer

- Tab moves through card content and Move buttons in reading order. Enter/Space/ArrowDown open the
  menu (Menu Button pattern); activation moves the card and closes the menu.
- After a move, once the application renders the card in its new place, focus returns to that
  card's Move button (only if focus was lost or inside the board).
- Mouse/pen: press on the card (not on interactive content), move 4px to lift it. Touch: hold
  still for 400 ms to lift (moving earlier scrolls the board as usual); a long press may start on
  a link, and the click after a drag is suppressed so the link is not followed.
- Lifted card: a floating, inert copy (manual popover in the top layer, slightly tilted, large
  shadow) follows the pointer; the card itself stays as a dashed slot of the same size. The drop
  target is the column under the pointer; the position is computed from the other cards' middles.
  Near the board's inline edges the columns scroll horizontally.
- Release inside a column requests the move; release outside, Escape, Tab, pointercancel, lost
  capture, disabling or replacing `columns` cancel. The card receives focus when it is lifted so
  Escape reaches the board.
- RTL: columns flow from the inline start; vertical meaning of up/down is unchanged.

- Motion: when `columns` change, cards that stay on the board slide from their old place to the new
  one (`duration-slow`, `ease-out`, transforms only); a dropped card starts where it was let go.
  New cards just appear. Nothing moves when the duration token is zero (reduced motion).

## ARIA contract

- Board: role=group with `label` and `aria-describedby` instructions.
- Column: `section` labelled by its title, which includes the spoken count.
- Cards: `ul`/`li`; the Move button name is `moveLabel(card.label)`.
- Announcements: `movedText(card, column, position, total)` when a move is requested,
  `canceledText(card)` when an active drag is canceled. The request is announced at emit time; if
  the application rejects it, it should show its own feedback.

## Component tokens

`--vd-kanban-gap` (space-4), `--vd-kanban-column-width` (18rem), `--vd-kanban-column-padding`,
`--vd-kanban-column-radius` (radius-surface), `--vd-kanban-column-bg` (surface-sunken),
`--vd-kanban-column-border`, `--vd-kanban-card-gap`, `--vd-kanban-card-padding`,
`--vd-kanban-card-radius` (concentric), `--vd-kanban-card-bg` (surface-raised),
`--vd-kanban-card-border`, `--vd-kanban-card-shadow` (highlight-top), `--vd-kanban-muted`,
`--vd-kanban-active-bg`, `--vd-kanban-marker` (color-focus), `--vd-kanban-ghost-shadow`
(shadow-lg), `--vd-kanban-ghost-tilt` (2deg, mirrored in RTL). Forced colors: system borders,
Highlight for the drop marker and dragged card.

## Adapter notes

Pure core (`core/kanban.ts`): ID validation, move requests with clamping, immutable apply, insert
index and column hit testing. Angular binds pointer capture on the card, signals and OnPush, menus
from `@vadem/ui/menu`; no document listeners, CDK or runtime dependencies.

## Column order, limits and locks

Status: experimental. The existing card API remains stable.

### Column order

`reorderColumns` (boolean, default false) adds a menu button named for each column to its header.
Move earlier and Move later follow array order, so earlier is toward the right in RTL.
Unavailable directions have `aria-disabled`. The keyboard contract matches the card menu.
The board emits `columnMove` with `{ columnId, fromIndex, toIndex, method: 'menu' | 'pointer' }`
using zero-based indices in the original and resulting order respectively. The existing status
region announces the title, the same action label and the new one-based position and total.
Focus returns to the moved header's button after the application renders that order.

Drag the header with the card lift threshold, touch hold, capture, ghost, cancellation,
edge scrolling and click suppression. Interactive header content including links is excluded
even on touch. The column under the pointer gives the final index. The source section has
`data-dragging` and the destination shows a logical `data-drop="before"` or `"after"` line.
Columns settle with the card motion tokens and respect reduced motion.

The application can apply the request with `vdKanbanApplyColumnMove(columns, move)`.
This preserves all column objects and returns the original array for invalid indices, a stale
source ID or index, a no-op or an attempt to displace a locked column.

### Capacity

A column's optional `limit` accepts non-negative integers including zero. Ignore all other values.
Display count / limit with a localized plural-aware spoken equivalent. At capacity the section
has `data-limit="reached"` and a bold count. Above capacity use `data-limit="exceeded"` and
the danger text color. The numbers themselves ("5 / 4") carry the state without color.

`enforceLimits` (boolean, default false) prevents incoming moves to either state.
The Move to item has `aria-disabled` and a reason in its accessible name. No drop marker
or request is produced for that destination. Reordering within the column remains available.
The application owns validation when applying deferred moves.

### Locks

A card with `locked: true` keeps its interactive content and replaces its Move button with
a labelled lock icon. It cannot be lifted or moved, but other cards can move around it.
A column with `locked: true` includes the lock in its accessible name, locks all its cards
and refuses incoming moves. Its header menu button, if present, is disabled. Its index is fixed
so other columns cannot move across it. Lock rules apply independently of capacity.
