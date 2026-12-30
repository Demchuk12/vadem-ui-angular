# Filter builder

Status: experimental · Pattern: labelled group of native lists and form controls

## Anatomy and props

`<vd-filter-builder [fields]="fields" [(value)]="filter" [maxDepth]="2" />`

- Required `fields` describe unique string ids, labels and types. Only choice fields use options.
- `value` defaults to an empty all group. Give each item a stable unique id.
- `maxDepth` counts the root as level one. It limits adding groups, never hides supplied data.
- `disabled` defaults to false. `label` overrides the localized group name. No content slots.

## Events and states

Every edit emits an immutable draft through valueChange. Pass `vdFilterComplete(filter, fields)`
to a server. It omits missing fields, invalid operators, incomplete or reversed ranges, empty
values, stale choices and empty subgroups. Missing fields remain visible and removable in the draft.
A new row uses the first field and its first operator. Changing types resets both operator and
value. Compatible edits preserve values and retain only choices present in the new field.
Unary operators store null. Ranges have from and to bounds, either nullable while editing.

`vdFilterMatches(filter, record, fields)` ignores incomplete clauses. Empty queries match all.
All requires every item, any requires one. Ranges are inclusive. Dates use the written calendar
day, without time zone conversion. Text uses normalized substring, prefix or equality checks.
Choice arrays use overlap for isAnyOf and no overlap for isNoneOf. Negative comparisons include
empty records (null, undefined, empty string or empty array).

## Keyboard and ARIA contract

Tab through the match selector, list items and add buttons. Controls retain their own keyboard
behavior. Groups and list items have localized names with positions. Each editor has a name,
and removal names the position and field. Adding a group includes its first condition.
Focus moves to the new field, or after removal to the next sibling condition's remove button,
then previous, then the group's Add condition. Empty roots explain how to start.

## Component tokens and adapter notes

Global CSS uses --vd-filter-builder-gap, --vd-filter-builder-padding, --vd-filter-builder-border
and --vd-filter-builder-muted. Rows stack below 40rem of group width. The Angular adapter owns
focus and locale. The immutable serializable tree and evaluation are independent of the view.
