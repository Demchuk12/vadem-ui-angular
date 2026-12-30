# Changelog

## Unreleased

### Added

- Polish and German component texts: `vdLocalePl` and `vdLocaleDe` in `@vadem/ui/locale`.
- Data grid (`@vadem/ui/data-grid`, experimental): cell editing for text, numbers, dates, choices and
  booleans with validation, range selection, copy and paste with spreadsheets, and a rendered window
  for thousands of rows.
- Filter builder (`@vadem/ui/filter-builder`, experimental): conditions and nested groups joined by all
  or any. The value is plain data; `vdFilterComplete` prepares it for a server and `vdFilterMatches`
  applies it to records.
- Select, combobox and multi-select: `items` takes the options as data and renders only the visible
  rows, so lists with thousands of options open and filter without a delay (experimental).
- Month picker: `clearable` adds a button to the dialog that empties the field.

### Fixed

- Input mask: a pasted number that starts with the country code without a plus (`380671234567`) no
  longer loses its last digits.

## 1.5.0 - 2026-12-30

### Added

- Test helpers (`@vadem/ui/testing`, experimental): `vdTesting()` drives selects, menus, dialogs,
  tabs, fields, tables and toasts by role and accessible name, and `vdInstallDomStubs()` adds the
  popover and dialog methods that jsdom lacks.
- `ng generate @vadem/ui:screen <name> --type=list|record|form|sign-in` writes a starter screen with
  its own tests into the application.

### Fixed

- Select, multi-select, date picker and tree select bound with `formControlName` now show the
  control's error and required state. With `[formControl]` and `[(ngModel)]` they already did.
- Tree and tree select: items rendered from data by nested `@for` blocks no longer fail with NG0950,
  and creating a tree with thousands of items no longer takes quadratic time.

## 1.4.0 - 2026-12-27

Everything new is additive and experimental.

### Added

- Tree select (`@vadem/ui/tree-select`): a form field that opens a tree and shows the chosen value.
- Tree: checkboxes with a mixed state (`checkable`, `checked`), branches loaded on demand (`lazy`,
  `loading`) and Angular forms support.
- Kanban: columns that can be reordered (`reorderColumns`, `columnMove`), column limits (`limit`,
  `enforceLimits`), and `locked` cards and columns.
- Charts: `interactive` with `pointClick` on bar, line and donut charts.
- Heatmap (`@vadem/ui/heatmap`) and scatter chart (`@vadem/ui/scatter-chart`).
- Schedule: `resources` as columns of the day view, moving and resizing events by touch, and
  `selectable` with `slotSelect` to create an event by dragging over empty time.

### Fixed

- Schedule: the `label` input now names the calendar, so several schedules on one page can be told
  apart by assistive technology.
- Notification list: "Mark all as read" no longer reports an error in the console.

## 1.3.0 - 2026-12-27

- Added `@vadem/ui/virtual`: `vdVirtual` renders only the visible rows of a long table or list with
  equal row heights and keeps focus, scroll position and table semantics.
- Table: sort by several columns with `multiSort` and `sorts`; `vdSortRows` accepts a list of sorts.
- Data table: resizable columns (`columnWidths`, `vd-column-resize`), pinned columns (`pinned`) and
  a custom column order (`columnOrder`, `orderedColumns()`, `moveColumn()`).
- Table: expandable rows with `vdRowToggle` and `vdRowDetail`.

## 1.2.0 - 2026-12-27

New components for common screens. All of them are experimental.

### Added

- Hover card (`@vadem/ui/hover-card`): a preview of what a link leads to, on hover or keyboard focus.
- Table of contents (`@vadem/ui/table-of-contents`): links to the headings of a page, with the
  section being read marked.
- Gallery (`@vadem/ui/gallery`): image thumbnails and a full-screen viewer with keyboard and swipe.
- Input mask (`@vadem/ui/input-mask`): `vdMask` formats a native text field, such as a phone number,
  and `vdUnmask()` returns only the characters the user entered.
- Notification list (`@vadem/ui/notification-list`): the content of a notification center, with
  unread markers and "Mark all as read".

## 1.1.0 - 2026-12-26

Everything below is additive and experimental: see `docs/COMPATIBILITY.md` for what that status means.

### Added

- Select, combobox and multi-select: values of any type with `compareWith`. A `null` option means
  "none". Without a type argument values stay strings.
- Multi-select: `remote` search with `queryChange`, `loading` and `errorText`, `labelFor`,
  `selectAll`, `maxSelected`, and `creatable` with the `create` event.
- Menu: submenus (`vdSubmenuTrigger`), `vdMenuItemCheckbox`, and `vdMenuRadioGroup` with
  `vdMenuItemRadio`.
- Dialog: `VdDialogs.open()` shows a component in a dialog and returns a `VdDialogRef` with its
  `result`.
- Toast: `loading` toasts and `VdToaster.update()`.
- Date range picker: `presets` and a two-month view (`months`).
- Date and time input (`@vadem/ui/date-time-input`): one local `YYYY-MM-DDTHH:mm` value.
- Month picker (`@vadem/ui/month-picker`): a month or, with `mode="year"`, a year.
- Locale: entries for the features above. They are optional and fall back to English, so a custom
  `VdLocale` keeps compiling.

### Changed

- Toast: an action button closes its toast before it runs, so the action can show or update toasts.
  When a fourth toast arrives, finished toasts leave before loading ones.

### Fixed

- Date range picker: leaving an unchanged field no longer emits an equal range or closes the open
  calendar.

## 1.0.0 - 2026-12-24

No code changes since 0.15.0. From here on, a stable component changes incompatibly only in a major
version; see `docs/COMPATIBILITY.md`.

### Upgrading from an older version

| From             | Check                                                                                                                                                                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.14 and older   | Imports of internal helpers: the table under 0.15.0 names each replacement.                                                                                                                                                                  |
| 0.12 and older   | A `VdLocale` written without spreading `vdLocaleEn` or `vdLocaleUk` needs `amountInput`, `itemList` and `select.loadingText`.                                                                                                                |
| 0.11 and older   | Segmented controls and small multi-select and color picker fields change by 2px, and an empty tag input is 8px lower, to match Input. Multi-select chips are neutral. In tests, the view switch of the schedule is a group of radio buttons. |
| 0.10.0 and older | A `VdLocale` written from scratch needs `bulkBar`.                                                                                                                                                                                           |
| 0.9 and older    | Primary buttons are ink and the default accent is Forest green. `data-primary="accent"` brings back accent-filled buttons, `--vd-hue-accent` sets your own hue.                                                                              |

## 0.15.0 - 2026-12-23

The candidate for 1.0: from this version on, the public API is what 1.0 will promise.

### Added

- Every component is marked stable or experimental, in its spec and on the site. What each status
  promises is described in `docs/COMPATIBILITY.md`.

### Removed

Internal helpers are no longer exported. Components, their inputs and their behavior do not change.

| Entry point  | Removed                                                                                                                                             | Use instead                                                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `dialog`     | `VdDialogController`, `VdSheetDrag`, `vdSheetShouldDismiss`, `vdIsOutside`, `vdViewportGutters`, their options types and the `VD_SHEET_*` constants | `vdDialog`                                                                  |
| `menu`       | `VdMenuController`, `VdMenuControllerOptions`                                                                                                       | `vdMenu`                                                                    |
| `toast`      | `VdToastStore`, `VdToastStoreOptions`, `VD_TOAST_DEFAULTS`                                                                                          | `VdToaster`                                                                 |
| `tooltip`    | `vdResetTooltipWarmth`                                                                                                                              | nothing; it served the library's own tests                                  |
| `tabs`       | `vdRovingTarget`, `vdIsActivationKey` and their types                                                                                               | `vdTabs`; the helpers remain in `keyboard`, without a compatibility promise |
| `chart`      | the drawing functions (`vdLinePath`, `vdNiceTicks`, `vdStack` and others) and their types                                                           | the chart components; `VdChartSeries` and `VdChartRange` stay               |
| `pagination` | `vdPageRange`, `VdPageItem`                                                                                                                         | `vd-pagination`                                                             |
| `slider`     | `vdSliderFill`                                                                                                                                      | `vdSlider`                                                                  |
| `kbd`        | `vdParseShortcut`, `VdShortcutKey`                                                                                                                  | `vd-kbd`, `vdShortcutAria`                                                  |
| `calendar`   | `vdMonthGrid`, `vdDateOrder`, `VdCalendarDay`                                                                                                       | `vd-calendar`                                                               |

## 0.14.0 - 2026-12-23

### Fixed

- Date range picker and color picker: in Firefox the popup no longer opens outside the window when
  there is no room beside the field (small screens, enlarged text).
- Bottom sheet: a short drag that pauses before the release snaps back. It used to count as a flick
  and close the sheet.
- Number input: the step buttons keep at least 24px in a narrow field.

### Changed

- Firefox and WebKit tests are required, like Chromium. See `docs/COMPATIBILITY.md`.

## 0.13.0 - 2026-12-23

### Added

- Amount input (`@vadem/ui/amount-input`): a money field with a `number | null` value in major
  units. It reads `1 234,5` and `1,234.50`, groups digits only while unfocused, and checks
  `minValue` and `maxValue`.
- Item list (`@vadem/ui/item-list`): records on a native list with media, title, description, end
  content, an unread marker and one link that covers the row.
- Page header (`@vadem/ui/page-header`): media, heading, description and actions that wrap on a
  narrow page.
- Tab bar (`@vadem/ui/tab-bar`): bottom navigation for phones with a safe area and an optional main
  action.
- Combobox: `remote` search with `queryChange`, `loading`, `errorText`, `selectedLabel` and
  `loadingText`. Without `remote` nothing changes.
- Table: `tr[vdRowLink]` follows the link of a row from a click anywhere in it.
- Locale: `amountInput`, `itemList` and `select.loadingText`. A custom `VdLocale` object written
  without spreading a built-in pack must add them.

### Fixed

- Combobox: pressing the scrollbar or padding of the list no longer clears the typed text; text being
  composed with an IME is searched only when the composition ends.

## 0.12.0 - 2026-12-23

### Added

- Date picker: `size`, `readonly` and `touched`, as in the date range picker.
- Icons: `grip-vertical`.

### Changed

- One height per `size` across controls: 32, 40 and 48px. Segmented (was 30 and 42px), small
  multi-select and color picker (34px) and an empty tag input (48px at the default size) changed.
- Multi-select chips are neutral, like the tags of the tag input. Restyle them with
  `--vd-multi-select-chip-bg`, `-fg` and the new `-border`.
- Schedule: the view switch is a segmented control, so its options are radio buttons instead of
  toggle buttons. Tests that look for buttons there need an update.
- Reorder list: the drag handle shows a grip instead of up and down arrows.

### Fixed

- Date picker: the calendar closes when the control becomes disabled or read-only.

## 0.11.3 - 2026-12-23

### Fixed

- Donut chart: rendering on the server no longer stops Node with `cancelAnimationFrame is not defined`.
- Stepper: server HTML contains the status text of completed and invalid steps.
- Timeline and upload list: status names follow the active locale instead of staying English.
- Menu: a disabled item no longer runs the application's own click handler.
- Tooltip: keeps descriptions set by a binding or a field, and describes an input named by its
  `<label>` instead of replacing that name.
- Select and combobox: the `Escape` that closes the list no longer reaches a parent bar or panel;
  `Enter` during an IME composition no longer picks an option.
- Form error summary and option group labels: two undefined tokens replaced; group labels keep
  their source casing.
- Copy button: a one-line label stays level with the icon when another state wraps to two lines.

## 0.11.2 - 2026-12-22

### Fixed

- Line chart: long category labels at the edges stay inside the chart and clear of their neighbours.
- Copy button: the label stays next to the icon instead of floating in the space kept for the
  longest state.

## 0.11.1 - 2026-12-17

### Fixed

- Button: the 44px touch area of an icon-only button no longer covers the edge of the button or
  input next to it.
- Button: the label of a hovered pressed button keeps 4.5:1 contrast on the page background too,
  not only on a card.

## 0.11.0 - 2026-12-16

### Added

- Donut chart: `colors` input, parallel to `categories`, for parts that already have a color in
  the application. The merged remainder stays neutral.
- Icons: `car`, `coffee`, `house`, `message-circle`.

### Changed

- Button: icon-only buttons keep their size but take touches in a 44px area on touch screens.

### Fixed

- Button: the label of a hovered pressed button keeps 4.5:1 contrast in the light theme.

## 0.10.2 - 2026-12-16

### Fixed

- Dialog: `dismissible=false` now holds against repeated `Escape` presses; Chromium used to
  force-close the dialog on the third one.

## 0.10.1 - 2026-12-16

### Fixed

- Bulk bar: `label`, `selectionLabel` and `clearLabel` defaults now come from the active locale
  (`bulkBar` section) instead of fixed English strings. A custom `VdLocale` written from scratch
  needs the new section; one that spreads `vdLocaleEn` or `vdLocaleUk` does not.
- `ng add @vadem/ui`: the Ukrainian locale tip names the real export, `vdLocaleUk`.
- Table: `.vd-table-scroll` is now a positioned container, so visually hidden labels in clipped
  columns no longer add horizontal scrolling to the page on narrow screens.

## 0.10.0 - 2026-12-16

### Added

- Button (`@vadem/ui/button`): `pressed` input (`boolean | null`) reflecting `aria-pressed` and
  accent-subtle pressed styling for toggle, filter and view-switcher buttons (also applies when
  `aria-pressed="true"` is set directly).
- Bulk bar (`@vadem/ui/bulk-bar`): standalone contextual selection bar (`VdBulkBar`) with live
  selection count, built-in clear button, `Escape` shortcut, optional sticky bottom docking and
  `@starting-style` entrance.
- Select (`@vadem/ui/select`): `VdOptionGroup` for grouped options in Select, Autocomplete and
  Multi-select, automatically hidden when filtering hides all child options.
- Select & Multi-select: CSS-only mobile bottom-sheet presentation below `40rem` while keeping
  native `popover="auto"` and full keyboard/focus contracts intact.
- Schematics: `ng add @vadem/ui` registers `@vadem/ui/styles.css`, configures the chosen accent
  preset and guides `provideVdLocale`.

### Changed

- Visual direction: monochrome ink primary buttons (`--vd-color-primary` defaults to
  `--vd-color-ink` — near-black in light mode, crisp white in dark mode; opt-in
  `data-primary="accent"` restores accent-filled primary buttons) paired with Forest green
  (`--vd-hue-accent: 151`) as the default accent and slate-neutral surfaces (D141–D160).
- Charts: harmonized `--vd-color-chart-1` (indigo-violet) and `--vd-color-chart-2` (warm
  terracotta) with the Forest/slate palette while preserving contrast and CVD separation.
- Segmented control: increased active segment contrast in dark mode (`--vd-color-surface-overlay`
  plus a subtle inset border ring).
- Base typography: added `word-spacing: 0.09em` on `html` (reset on monospace) so `12px` Manrope
  text keeps clear word separation.

### Fixed

- Kanban: eliminated the FLIP animation race on menu moves by capturing card coordinates
  synchronously before emitting `cardMove`.
- Schedule: placed the current-time line behind event blocks, disabled mid-word hyphenation and
  clamped event titles to block height via container queries so titles never clip mid-line.
- Bar chart: truncated long horizontal category labels to stay within the chart card while keeping
  full labels in ARIA and tooltips.

## 0.9.0 - 2026-12-08

### Changed

- Donut chart: a new set of parts (first appearance, another month or kind) sweeps in clockwise
  from 12 o'clock over the empty track while the centre counts up to the total, and the list rows
  follow one after another. New values for the same parts count from the last figure; the ring
  does not replay. `--vd-donut-delay` holds the entrance back. Reduced motion shows everything at
  once, and screen readers get the exact total, never the running figure.

### Fixed

- Donut chart: the ring keeps its size beside the list.

## 0.8.0 - 2026-12-07

### Added

- Chart: `vd-donut-chart` for the parts of one total, such as a month's spending by category.
  The total sits in the centre of the ring, and a list shows every part with value and share,
  largest first. Hovering a slice or a row pairs them: the slice pops out and a tooltip outside
  the ring shows the part's value and share. Past `maxSlices` (default 6) the smallest parts
  merge into a neutral "Other". The list is the accessible data; the ring is decorative. Tokens
  `--vd-donut-size`, `--vd-donut-track`; helpers `vdDonutSlices`, `vdDonutAngles`, `vdArcPath`;
  locale keys `chart.totalLabel`, `chart.otherLabel` (en, uk).

## 0.7.0 - 2026-11-26

### Added

- Icons: `archive`, `bar-chart`, `building`, `image`, `package`, `phone`, `tag`.
- Chart: bars grow from the zero line and lines draw themselves when a chart first appears. Later
  data, size and theme changes stay instant; reduced motion turns it off.
- Kanban: cards slide to their new places when `columns` change, and a dropped card settles from
  where it was let go. Off when the duration token is zero (reduced motion).

## 0.6.0 - 2026-11-13

### Added

- Icons: `heart-pulse`, `refresh-cw`, `watch`.
- Line chart: `zero` input. `[zero]="false"` fits the value axis to the data for values that never
  approach zero, such as heart rate; the area under a single series then rests on the plot floor.
  `vdNiceTicks` and `vdExtent` take an optional `includeZero` argument (default `true`).
- Line chart: `ranges` highlight stretches of categories (`{ from, to, label, tone? }`) behind the
  line. Labels appear in the tooltip, the point's accessible name and a data-table column
  (`rangeLabel`, locale key `chart.rangeLabel`, en and uk). Tones `neutral` and `accent` are built
  in; others are styled with `--vd-chart-range-fill`. Helper `vdRangeNotes`.
- Docs: the ramp curves `--vd-l-*` / `--vd-c-*` and hue/chroma knobs are public tokens; the usage
  guide shows how an application builds its own colors on them.

## 0.5.0 - 2026-11-07

### Added

- Leaderboard: `change` on a row shows a score change once, such as "+600" rising from the score,
  and flashes the row in its tone (gain or loss). Under reduced motion it only fades.

## 0.4.0 - 2026-11-07

### Added

- Select: content with `slot="start"` is shown in the trigger before the value, for example the
  selected option's icon.

## 0.3.0 - 2026-11-07

### Added

- Buzzer (`@vadem/ui/buzzer`): a large press-to-answer button that reacts on pointer down, with
  locked, ready, won and spent states, blocked touch gestures, and focus kept in every state.
- Board (`@vadem/ui/board`): titled columns of value tiles on subgrid, as buttons or read-only
  elements, with open, active and played states; each column becomes a row below 40rem of the
  board's own width. Locale key `board.playedLabel` (en, uk).
- Leaderboard (`@vadem/ui/leaderboard`): ordered standings with shared ranks, the viewer's row,
  negative scores, inactive players, status content and per-row actions.

## 0.2.0 - 2026-10-22

### Added

- Schedule (`@vadem/ui/schedule`): month, week, day and agenda views of application-owned events
  with overlap layout, all-day and multi-day events, a now line, keyboard day navigation, event and
  empty-slot activation, mouse dragging and resizing that emit change requests
  (`vdScheduleApplyChange`), and a compact month on narrow screens.
- Kanban board (`@vadem/ui/kanban`): columns of application-owned cards with a per-card Move
  menu (keyboard and touch), dragging between columns with a lifted card that follows the
  pointer (mouse/pen, and long press on touch), edge auto-scroll, a drop marker, Escape/Tab cancel, focus restored after a move, spoken announcements, custom card and column header
  templates, and `vdKanbanApplyMove` to apply move requests immutably.

## 0.1.0 - 2026-10-21

### Added

- Public API snapshot (`docs/api-surface.json`) with `npm run check:api` / `update:api`, run in CI
  and before publishing.
- Members demo screen (`screens/members`): a complete admin workflow made only of library
  components. List with search, sort and pages; create/edit in a modal form with validation and a
  server conflict; confirmed delete that survives a failure; loading, error and empty feedback;
  toasts. Browser tests cover the whole flow.

### Breaking (pre-1.0)

- `@vadem/ui/chart` core helpers now carry the library prefix, like `vdSortRows` and
  `vdPageRange`: `linearScale` -> `vdLinearScale`, `niceTicks` -> `vdNiceTicks`,
  `bands` -> `vdBands`, `nearestIndex` -> `vdNearestIndex`, `stack` -> `vdStack`,
  `extent` -> `vdExtent`, `barPath` -> `vdBarPath`, `linePath` -> `vdLinePath`,
  `areaPath` -> `vdAreaPath`.

### Fixed

- Announce validator-derived required state: Reactive/Template `Validators.required` and
  `requiredTrue` now set `aria-required="true"` on inputs, checkboxes and switches, and the
  native `required` attribute on radios. Previously only the `aria-hidden` `*` marker showed it.

- Slider: restore a visible keyboard focus indicator in forced-colors mode (the native control's
  own indicator was removed by `outline: none`).

### Changed

- Field, Input, Checkbox, Radio and Switch specs are now `stable`, backed by unit tests (Reactive
  and Signal Forms), browser checks at 320px, with long Ukrainian labels, forced colors, reduced
  motion and disabled states.
- Specs with dedicated browser tests and axe coverage are now `stable`: Alert, Calendar, Card,
  Accordion, Breadcrumbs, Button, Dialog, Kbd, Progress, Menu, Popover, Multi-select, Dropzone,
  Sidebar, Pagination, Segmented, Slider, Select, Stat, Toast, Table, Tabs, Search input, Upload
  list and Tooltip. Avatar, Badge, Empty state, Chart and Locale stay `draft`.
- Every gallery page is checked for 320px overflow (LTR/RTL), reduced motion and a visible
  forced-colors focus indicator on each tab stop; Select inside a modal dialog is covered.

## 0.0.3 - 2026-10-21

### Fixed

- Point the package `homepage` to the published component gallery site.
- Inset the file-preview surface and separate it from the dialog heading and actions.

- Close Select/Combobox lists when disabled and repair active option IDs after dynamic
  removal/disable without mutating the selected value; retain shared Multi-select behavior.
- Clear a pending Combobox query when Reactive/Template Forms writes a new value or resets.

- Clarify Field/Input, Select/Combobox, Dialog, and Menu contracts, including locale defaults
  and the distinct Tab selection behavior.

- Match the exported `VD_VERSION` to the library manifest (`0.0.3`).
- Correct the Data table import in the usage guide to `@vadem/ui/table`.

### Added

- Select and Combobox Tab regression scenarios and a bounded contract-review checklist.

- Owner-approved MIT licensing for Vadem's own code, included in the built package.

- Package checks for version agreement, secondary exports, CSS/fonts, README, and notices.
- An independent tarball consumer that compiles all entry points and exercises the documented
  form, dark/light themes, font loading, and axe in Chromium.
- A CI consumer job, release-time package verification, and compatibility/public API policy.

These changes are not included in the earlier npm `0.0.2` artifact.

## 0.0.2 — 2026-10-21

- Published through GitHub Actions OIDC with provenance and a matching GitHub Release.
- Included context-menu/focus fixes and expanded English documentation/examples.

[GitHub release](https://github.com/Demchuk12/vadem-ui-angular/releases/tag/v0.0.2).
