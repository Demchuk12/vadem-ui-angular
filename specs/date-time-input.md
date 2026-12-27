# Date and time input

Status: experimental · Pattern: labelled group with date picker and native time input

## Anatomy and props

`vd-date-time-input` groups a Date picker and Time input. Both labels, the group name and
local error use locale.dateTimeInput. The two parts stack on narrow containers. No slots.

- value (two-way, default null) is a local YYYY-MM-DDTHH:mm string. No offset or conversion.
- minDateTime and maxDateTime default to null. Inclusive time limits apply only on boundary dates.
- minuteStep defaults to 1. Positive whole minutes use the native step base (minimum time
  on the first date, midnight otherwise).
- locale defaults to the app locale. size is sm, md (default) or lg.
- disabled, readonly, invalid and required default to false. touched gates form feedback.

## Events and states

valueChange emits a complete valid pair or null. Incomplete, malformed, off-step or
out-of-range edits clear stale values and produce a dateTime parse error. Two empty
parts clear the value without a parse error. Enter or leaving the group shows local
feedback and preserves the draft. Leaving emits touch. Applications validate required
and externally supplied model values. Host data-size, data-disabled, data-readonly and
data-invalid reflect state. Disabled fields skip focus and readonly fields allow inspection.

## Keyboard and ARIA

Date picker typing, calendar grid keys and native time segments retain their contracts.
Alt+Down on time opens its hour and minute lists. Escape dismisses a popup.
One named group, separately named fields and shared Field hint/error and local error IDs.
The Field label targets the date input. Native required and aria-invalid apply to both.

## Component tokens

Uses Input, Date picker and Time input states, space-3 gap and danger-text feedback.

## Adapter notes

VdDateTimeInput from @vadem/ui/date-time-input supports Reactive and Signal Forms.

The composed Date picker accepts an optional draftText input. While editing, this lets the
group retain unfinished date text independently of the committed value and clear it on reset.
Time input exports vdTimeAllowed to check an HH:mm value against the same native constraints
as its popup without enumerating every minute.
