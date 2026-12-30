# Locale

Status: stable · Pattern: shared configuration (no DOM)

Default user-facing strings of all components: accessible names, announcements, empty and error
text, and count phrases. One locale object is active per application or per subtree; a text
input on a component instance can override its default.

## Shape

`VdLocale` has `code` (BCP 47 tag) and one section per component, named after the component in
camelCase (`toast`, `datePicker`, `multiSelect`...). Each section repeats the names of that
component's text inputs, so documentation for an input is also documentation for its locale
entry. Count-dependent entries are functions (`resultsText(count)`, `starLabel(value)`).

Packs: `vdLocaleEn` (default), `vdLocaleUk`, `vdLocalePl` and `vdLocaleDe` (formal "Sie"). Plurals use CLDR rules through
`vdPlural(code, count, { one, few, many, other })`, where `#` is replaced by the count;
Ukrainian needs one/few/many ("1 підказка", "3 підказки", "5 підказок").

## Resolution

For every text input: value set on the instance, otherwise the active locale entry of the same
name. Inputs that have no locale entry (placeholders left empty by default, value formatters
such as `valueText`) are unchanged.

Select, Combobox and Multi-select share `select.emptyText`. Only remote Combobox uses
`select.loadingText` ("Loading…" in English, "Завантаження…" in Ukrainian).

Timeline items use `timeline.statusLabel[status]` when `statusLabel` is missing, empty or
whitespace-only. Upload lists use `uploadList.labels` for statuses, actions and empty text.
An explicit `labels` object replaces that entire group without affecting `uploadList.label`.

`itemList.unreadLabel` names the unread marker on a list item.

`amountInput.errorLabel` is the message for unreadable text.
`amountInput.rangeLabel(min: string | null, max: string | null): string` receives formatted
bounds, with `null` for an absent bound.

Experimental Kanban entries are optional and fall back individually to English.
`kanban.columnMoveLabel(title)` names the header button. `earlierText` and `laterText`
also supply the action in `columnMovedText(title, action, position, total)`.
`limitedCountText(count, limit)` speaks capacity using plural rules. `lockedText`
and `fullText` explain unavailable destinations and the former also labels locks.

Optional chart entries for experimental `vd-heatmap` and `vd-scatter-chart` also fall back
individually to English: `chart.rowLabel` (heatmap table row header), `chart.seriesLabel`,
`chart.pointLabel`, `chart.xLabel`, and `chart.yLabel` (scatter table headers and default axis names).

Experimental schedule resources add optional `schedule.unassignedText` (falls back to English
"Unassigned"), used for the unassigned day-view column header and accessible event names.

## Adding a language

Create a full `VdLocale` object; the type lists every required key, so a missing string is a
compile error. Entries added after 1.0 are optional and fall back to English, so existing packs keep
compiling. Spreading `vdLocaleEn` gives English fallbacks for sections not yet translated.

## Adapter notes

Core: `projects/ui/locale/src/core/locale.ts` (no Angular): `VdLocale`, packs, `vdPlural`.
Angular: `VD_LOCALE` token (defaults to English), `provideVdLocale(locale)` for the application,
`vdLocaleProvider(locale)` in a component's `providers` for a subtree, and
`vdTexts(section, { input: this.input, ... })` inside components to resolve inputs.
React/Vue: a context/provide-inject value with the same object.
