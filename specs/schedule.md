# Schedule

Status: stable · Pattern: native tables, lists and buttons; month days use a roving tab stop with
[APG date grid](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/)
keys. No `role=grid`: cells contain several buttons.

A calendar of application-owned events in month, week, day and agenda views (activities in a CRM).
Not a date picker: use `@vadem/ui/calendar` to pick a date.

## Data

Times are local wall-clock strings without a time zone; the application converts from its
storage zone. Timed: `start`/`end` "YYYY-MM-DDTHH:mm", `end` exclusive. All-day: `allDay: true`,
`start`/`end` "YYYY-MM-DD", `end` is the last day (inclusive). Arithmetic treats every day as 1440
minutes (no DST gaps). IDs are unique; invalid data shows `invalidText` and no events.

## Props and events

| Name                                                                                                                                | Type                                                  | Default            | Notes                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------ | --------------------------------------------------------------- |
| events                                                                                                                              | readonly { id, title, start, end, allDay?, color? }[] | []                 | `color`: accent, neutral, success, warning, danger, info        |
| view                                                                                                                                | model 'month' \| 'week' \| 'day' \| 'agenda'          | month              | Two-way                                                         |
| date                                                                                                                                | model "YYYY-MM-DD"                                    | today              | Any date in the shown period; two-way                           |
| views                                                                                                                               | VdScheduleView[]                                      | all four           | Order of the view switch; one item hides it                     |
| locale                                                                                                                              | string                                                | LOCALE_ID          | Names, week start, date and time formats                        |
| firstDayOfWeek                                                                                                                      | 0-6                                                   | locale             |                                                                 |
| dayStartHour, dayEndHour                                                                                                            | number                                                | 0, 24              | Visible hours in week/day views                                 |
| scrollToHour                                                                                                                        | number                                                | 8                  | Initial scroll of week/day views (once per period)              |
| slotMinutes                                                                                                                         | number                                                | 30                 | Snapping for drag, resize and empty-time clicks (5-120)         |
| maxEventsPerDay                                                                                                                     | number                                                | 3                  | Month chips before "+N more"                                    |
| agendaDays                                                                                                                          | number                                                | 14                 | Days listed by the agenda (only days with events are shown)     |
| now                                                                                                                                 | "YYYY-MM-DDTHH:mm" \| null                            | null               | Draws the now line and defines today; the app updates it        |
| editable                                                                                                                            | boolean                                               | true               | Pointer drag and resize; activation and slot clicks always work |
| label, todayText, previousLabel, nextLabel, viewLabel, monthText, weekText, dayText, agendaText, allDayText, emptyText, invalidText | string                                                | locale: schedule.* | UI copy                                                         |
| moreText, eventsText, changedText, canceledText                                                                                     | functions                                             | locale             | Plural-aware counts and announcements                           |

Outputs: `eventActivate(event)` on click/Enter/Space; `slotActivate({ date, time })` on a click on
empty space (`time` "HH:mm" snapped in week/day, null for a whole day); `eventChange({ id, start,
end, allDay, kind: 'move' | 'resize' })` after a drag. The schedule never edits `events`;
`vdScheduleApplyChange(events, change)` applies a change immutably.

## Views

- Toolbar: Today, previous/next period (icon buttons with labels, mirrored in RTL), the period
  title (polite live region) and a view switch (native radios in a named `radiogroup`).
- Month: a 6-week table with weekday headers (`abbr` long names). Each cell has a day button
  (number; label = long date + event count; `aria-current=date` for today) and chips for its
  events (time + title, ellipsis). Overflow shows "+N more", which opens the day. Multi-day events
  show a chip on each day. In containers narrower than 36rem, day buttons grow into touch targets
  and show the total number of events under each populated date in place of chips.
- Week/Day: column header buttons (open the day), an all-day row, and a scrollable time grid
  (`role=region`, focusable) with hour lines. Overlapping events share the column width (each
  cluster gets the fewest columns). Events beyond the visible hours are clipped with square
  corners. The now line marks `now` on its day.
- The month table, the agenda and the time grid region are named "label, period", so several
  schedules on one page stay distinguishable: give each its own `label`.
- In a narrow week view, the time grid scrolls in both directions with the dates pinned
  above the events and the hour labels pinned at the inline start. The selected day starts in view.
- Agenda: days with events are grouped under a date and a today cue. Each button shows the
  title and a separate time range, with “…” for events continuing across days. Titles wrap
  and numeric time ranges keep their reading order in RTL. Empty periods use `emptyText`.

## Keyboard

- Tab: toolbar, then the month grid's single day stop and that day's chips, or the week/day
  header buttons, all-day chips, the scroll region and event blocks in time order.
- View switch: Tab focuses the checked radio. Arrow keys change the selected view.
- Month day button: arrows move by day/week (mirrored in RTL), Home/End to week start/end,
  PageUp/PageDown by month, Shift+PageUp/PageDown by year; moving outside the period changes it.
  Enter/Space opens the day view when available and moves focus to its period title.
- Events: Enter/Space activate (`eventActivate`). Moving or resizing with the keyboard is the
  application's edit form, opened from activation (the single-pointer alternative to dragging).

## Pointer

Mouse/pen only (touch scrolls). Press an event and move 4px to drag; release over another day or
time to request a move (whole days in month and all-day rows, snapped minutes in the time grid).
The bottom edge of a timed block resizes it (minimum one slot). A dashed preview shows the target
time; month cells and all-day cells show a focus-colour outline. Escape, Tab, pointercancel or
replacing `events` cancel. The click after a drag or a canceled drag is suppressed.

## ARIA contract

- Event buttons are named "title, date, time range" (or "All day" with the date range).
- The period title is `aria-live=polite`; changes are announced through a persistent
  `role=status` (`changedText`, `canceledText`).

## Component tokens

`--vd-schedule-gap`, `-border`, `-bg`, `-muted`, `-radius` (radius-surface), `-cell-height`
(7rem), `-hour-height` (3rem), `-gutter` (3.5rem), `-max-height` (36rem), `-agenda-time` (9rem),
`-resource-width` (11rem; 10rem under 36rem), `-event-radius`, `-today-bg`/`-today-fg` (action),
`-now` (danger), `-now-size`, `-marker` (focus). Event colours map to the semantic subtle/solid
pairs like Badge. Forced colors: system borders for events, Highlight for today, previews,
dragged items and the now line.

## Adapter notes

Pure core (`core/schedule.ts`, no Angular, no other entry points): parsing, validation, view
ranges, period steps, resource columns, overlap layout, hit testing, range selection, touch
move/resize thresholds, edge auto-scroll, move/resize/apply. Angular renders views with signals
and OnPush, handles pointer interactions in a dedicated helper (`schedule-pointer.ts`) and reads
date helpers from `@vadem/ui/calendar`. No document listeners, CDK or runtime dependencies.
Recurrence and time zones are out of scope.

## Resources, touch dragging and drag-to-create

Status: experimental. The existing schedule API remains stable; without the new inputs behavior,
markup and emitted payloads stay unchanged.

### Resources

- `resources`: `readonly { id: string; title: string }[]` (default `[]`). Events accept an
  optional `resourceId?: string`. `unassignedText` (string, default `locale: schedule.unassignedText`,
  falling back to English "Unassigned") labels the unassigned column and events.
- Duplicate or empty resource IDs put the schedule into the invalid state, like event IDs.
- Resources change the **day** view only: one column per resource in the given order instead of the
  single day column, plus a final unassigned column shown only when the shown day has events without
  a known resource. Month, week and agenda keep their layouts, and every event's accessible name
  includes its resource title (or `unassignedText`) whenever `resources` is non-empty.
- Each resource column has a non-interactive header with the resource title, its own all-day cell,
  independent overlap layout, and a shared now line across all columns. Columns keep a minimum width
  (`--vd-schedule-resource-width`) and the grid scrolls horizontally with the hour labels and
  headers pinned, like the narrow week view.
- Dragging sideways moves an event between resources (timed blocks and all-day chips).
  `VdScheduleEventChange` and `VdScheduleSlot` include an optional `resourceId` (`string` or `null`
  for unassigned) only when resources are in use in the day view. `vdScheduleApplyChange` applies
  it (clearing `resourceId` for `null`) and leaves `resourceId` untouched when omitted.

### Touch dragging

- Holding still on an event for 400 ms lifts it (move, or resize from the bottom edge), using the
  same threshold and slop as Kanban; moving earlier scrolls normally.
- While lifted, page and grid scrolling under the finger are prevented; resting near the edges of
  the scroll region auto-scrolls in the scrollable axes (respecting RTL and pinned gutters).
- Native long-press context menus and text selection are suppressed on events. A short tap still
  activates (`eventActivate`). Escape, `pointercancel`, `lostpointercapture`, a second finger or
  replacing `events` cancel.
- The touch resize edge offers up to a 44px hit target without visually enlarging the handle or
  covering short events: blocks under 44px high can only be moved.
- Applies everywhere mouse dragging works: week and day timed blocks, all-day chips and month chips.

### Create by dragging

- `selectable` (boolean, default `false`) enables dragging vertically on empty time in week and day
  views to emit `slotSelect({ date, start, end, resourceId? })` with `"HH:mm"` snapped to
  `slotMinutes` (`"24:00"` is the end of the day; `resourceId` is present only when resources are
  in use in day view).
- Dragging draws a dashed preview showing the snapped time range (`data-state="selecting"` on the
  host) and emits on release. A press without movement stays `slotActivate`. Dragging upwards works,
  minimum duration is one slot, and the range stays within the starting day, resource and visible
  hours.
- Mouse/pen starts after 4px; touch starts after the 400 ms hold. Escape, `pointercancel`,
  `lostpointercapture` and a second finger cancel without emitting.
- Keyboard alternative: the application's own event-creation form opened from a toolbar action or
  the day button.
