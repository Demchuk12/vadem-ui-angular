# Charts

Status: stable · Pattern: SVG figure with a data-table twin; method: dataviz (form, color, marks,
interaction, accessibility)

`vd-bar-chart`, `vd-line-chart`, `vd-donut-chart` and `vd-sparkline` render data the application
already has.
Values are plain numbers; text comes from `format` (default `Intl.NumberFormat` in the locale).

## Choosing a form

| Job                                                            | Use                                                                        |
| -------------------------------------------------------------- | -------------------------------------------------------------------------- |
| One current value + change                                     | Stat (`vd-stat`), optionally with a sparkline                              |
| Compare magnitude across categories                            | Bar chart, one series (accent); `highlight` for emphasis                   |
| Distinct series side by side                                   | Bar chart, grouped (2–8 series, categorical palette)                       |
| Part-to-whole across categories (per month, per region)        | Bar chart, `stacked`                                                       |
| Part-to-whole of one total (this month's spending by category) | Donut, with its list                                                       |
| Trend over ordered categories                                  | Line chart; one series gets an area wash                                   |
| Long category names                                            | Bar chart, `orientation="horizontal"`                                      |
| Magnitude across two categorical dimensions                    | Heatmap (`vd-heatmap`, experimental; `specs/heatmap.md`)                   |
| Relationship between two continuous variables                  | Scatter chart (`vd-scatter-chart`, experimental; `specs/scatter-chart.md`) |

Never two value axes. Two measures of different scale are two charts.

## Anatomy

Bar and line:

```html
<vd-bar-chart class="vd-bar-chart" data-orientation="vertical">
  <vd-chart-frame class="vd-chart">
    <figure class="vd-chart__figure" aria-labelledby="title-id" [aria-busy] [data-loading]>
      <figcaption class="vd-chart__head">
        <span class="vd-chart__title" id="title-id">Запити до API</span>
        <span class="vd-chart__description">Тисячі запитів за день</span>
      </figcaption>
      <div class="vd-chart__toolbar">
        <ul class="vd-chart__legend">
          …
        </ul>
        <!-- 2+ series only -->
        <button class="vd-chart__table-toggle" aria-pressed aria-controls="table-id">
          Таблиця даних
        </button>
      </div>
      <div class="vd-chart__plot">
        <!-- LTR geometry -->
        <svg role="group" aria-labelledby="title-id">
          <g class="vd-chart__grid" aria-hidden="true" />
          <!-- hairline solid grid + ticks -->
          <g class="vd-chart__marks" aria-hidden="true" />
          <!-- bars / lines / dots -->
          <g class="vd-chart__axis" aria-hidden="true" />
          <!-- category labels, thinned -->
          <g class="vd-chart__hits">
            <!-- one rect per category -->
            <rect role="img" tabindex="0|-1" aria-label="Пн: Запити 4,2" data-index="0" />
          </g>
        </svg>
        <div class="vd-chart__tooltip" aria-hidden="true" data-side="start|end">…</div>
      </div>
      <div class="vd-chart__table-wrap" role="region" id="table-id">
        <!-- when toggled -->
        <table class="vd-chart__table">
          …
        </table>
      </div>
    </figure>
  </vd-chart-frame>
</vd-bar-chart>
```

Donut (no data-table toggle: the list is the data):

```html
<vd-donut-chart class="vd-chart vd-donut-chart">
  <figure class="vd-chart__figure" aria-labelledby="title-id">
    <figcaption class="vd-chart__head">…</figcaption>
    <div class="vd-donut">
      <!-- side by side from 30rem -->
      <div class="vd-donut__ring">
        <svg class="vd-donut__svg" aria-hidden="true">
          <!-- proportions only -->
          <path class="vd-donut__track" />
          <g class="vd-donut__marks"><path class="vd-donut__slice" data-series="1" /></g>
        </svg>
        <p class="vd-donut__center">Разом <span>26 409 ₴</span></p>
        <div class="vd-chart__tooltip vd-donut__tooltip" aria-hidden="true">…</div>
        <!-- hovered part -->
      </div>
      <ul class="vd-donut__list" role="list">
        <li class="vd-donut__item">key · name · value · share</li>
      </ul>
    </div>
  </figure>
</vd-donut-chart>
```

## Props

| Name                           | Type                                     | Default                       | Notes                                                                                                                     |
| ------------------------------ | ---------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| title                          | string                                   | required                      | Figure name (not left as a native `title` tooltip on the host)                                                            |
| description                    | string                                   | —                             | Caption: unit, period                                                                                                     |
| categories                     | `string[]`                               | `[]`                          | Full labels; the axis thins them, tooltip and table keep all                                                              |
| series                         | `{ name, values: (number \| null)[] }[]` | `[]`                          | `null` = missing: a gap, a dash in the table                                                                              |
| height                         | number (px)                              | 240                           | Includes the category axis band                                                                                           |
| format                         | `(n) => string`                          | Intl in locale                | Tooltip, labels, table                                                                                                    |
| axisFormat                     | `(n) => string`                          | compact Intl                  | Ticks (0 / 2,5K / 5K)                                                                                                     |
| categoryLabel                  | string                                   | locale: `chart.categoryLabel` | Table's first column header                                                                                               |
| tableLabel                     | string                                   | locale: `chart.tableLabel`    | Toggle name                                                                                                               |
| loading                        | boolean                                  | false                         | Refetch: previous render muted, `aria-busy`; nothing is destroyed                                                         |
| orientation (bar)              | `'vertical' \| 'horizontal'`             | vertical                      |                                                                                                                           |
| stacked (bar)                  | boolean                                  | false                         | Positives stack up, negatives down                                                                                        |
| highlight (bar)                | `number \| 'max' \| null`                | null                          | Emphasis, one series only: the rest is muted                                                                              |
| area (line)                    | boolean                                  | true                          | Area wash under a single series                                                                                           |
| ranges (line)                  | `{ from, to, label, tone? }[]`           | `[]`                          | Highlighted stretches of categories (indexes, inclusive) behind the marks; see Ranges                                     |
| rangeLabel (line)              | string                                   | locale: `chart.rangeLabel`    | Header of the ranges column in the data table                                                                             |
| zero (line)                    | boolean                                  | true                          | `false` fits the value axis to the data (heart rate, weight); the area rests on the plot floor. Bars always start at zero |
| categories, values (donut)     | `string[]`, `(number \| null)[]`         | `[]`                          | Parallel; zero, negative and missing parts are left out                                                                   |
| colors (donut)                 | `(string \| null)[]`                     | `[]`                          | CSS colors the parts already have in the application, parallel to `categories`; a part without one takes its palette slot |
| maxSlices (donut)              | number                                   | 6                             | 2..8 slices; past it the smallest parts merge into one neutral slice                                                      |
| totalLabel (donut)             | string                                   | locale: `chart.totalLabel`    | Caption of the centre total                                                                                               |
| otherLabel (donut)             | string                                   | locale: `chart.otherLabel`    | Name of the merged slice                                                                                                  |
| values, label (sparkline)      | `number[]`, string                       | required label                | `role="img"`, spoken summary (locale `chart.trendSummary`)                                                                |
| interactive (bar, line, donut) | boolean                                  | false                         | Experimental: opts into clickable data points, pointer cursor, `role="button"` (bar/line), native buttons in donut list   |

## Events (experimental)

| Name                          | Payload                                                                    | When                                                                                  |
| ----------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| pointClick (bar, line, donut) | `{ categoryIndex: number; seriesIndex: number \| null; category: string }` | Only when `interactive` is true: click/tap on a mark or band, or Enter/Space on focus |

`seriesIndex` is the hit bar, stacked segment or dot, or `null` for band clicks, keyboard
activation and donut slices. Donut emits the original `categories` index; the merged "Other"
slice is not interactive and never emits.

## Color

One series uses the accent. Several use `--vd-color-chart-1..8` in order, never cycled; an
entity keeps its slot when others are filtered out (pass series in a stable order). The palette
is validated for color-vision deficiency in both themes (D106). A donut takes slots in order of size
(largest first) and gives its merged remainder the neutral `data-series="rest"`. When the parts already have colors elsewhere in the application
(a budget's envelopes), pass them as `colors`, so one thing has one color on every screen; they need
3:1 against the surface, and the remainder stays neutral. Slot 4 is 2.3:1 on the light
surface, which the always-present legend and data table relieve. Text never takes a series
color: values, labels and legends use text tokens; identity sits in the key beside the text.

## Marks

Bars at most 24px thick with a 2px rounded data end and a square baseline; 2px surface gaps
between grouped bars and stacked segments. Lines 2px with round joins; dots 8px with a 2px
surface ring. Non-zero grid lines are 1px dashed (`2 3`) in the border color; zero is 1px solid and a step stronger. Category
labels are thinned so they never overlap; horizontal bars reserve up to 40% for names. An edge label
of a line chart moves inwards just enough to stay inside the chart.
Lines get direct end labels for 2–4 series; labels that would collide are dropped (the legend
still names every series).

Donut: a ring 15% of its diameter thick (the hole is 70%), slices separated by 2px surface gaps,
no rounded ends, starting at 12 o'clock and running clockwise in every writing direction. A single
part is a full ring without a seam. The centre holds the total in large tabular figures. The
highlighted slice moves out along its middle and grows by 5%.

## Ranges

A range marks a stretch of the category axis: a set in a workout, a sale, an outage. It is a
flat fill from its first to its last category position, behind grid and marks, never a second
value axis. `tone` becomes `data-tone`: `neutral` (default, fill token) and `accent` (subtle
action fill) are built in; any other name is the application's, styled through
`--vd-chart-range-fill`:

```css
.vd-chart__range[data-tone='effort'] {
  --vd-chart-range-fill: oklch(var(--vd-l-100) calc(0.16 * var(--vd-c-100)) 65);
}
```

The label of every range covering a category is part of that category everywhere: a line in
the tooltip, a suffix of the point's accessible name ("1:30: Пульс 140; Підхід 2") and a column
in the data table ("—" outside ranges). Colour never carries the meaning alone. Forced colors draw
ranges as a dashed outline.

## Interaction

| Input                                       | Result                                                                                                                                                                        |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pointer over the plot                       | Nearest category highlighted (band behind bars, crosshair on lines), tooltip                                                                                                  |
| Tab                                         | One stop per chart (the current category)                                                                                                                                     |
| Arrow keys, Home, End                       | Move between categories; tooltip follows focus                                                                                                                                |
| Leaving                                     | Tooltip hides                                                                                                                                                                 |
| Table toggle                                | Swaps the plot for a data table (`aria-pressed`), the same values in full                                                                                                     |
| Click / tap / Enter / Space (`interactive`) | Emits `pointClick`; touch tap both shows tooltip and emits. Categories expose `role="button"`, donut rows wrap parts in `<button>`. Without `interactive`, nothing changes.   |
| Pointer over a donut slice or list row      | Pairs them: the row is highlighted, the slice pops out while the others recede, and a tooltip outside the ring names the part with value and share; it stays inside the chart |

Tooltips list every series at that category, value first (strong) then name (muted), keyed by a
short line. They are visual only (`aria-hidden`); the focused category's accessible name carries
the same values, and the table carries all of them.

## Accessibility

Figure named by its title; plot `role="group"`; each category a focusable `role="img"` with its
values. The data table is the full equivalent and keeps its state across refetches. Missing
values read as "—", never as zero. Plot geometry stays LTR in RTL pages (like numbers); text,
legend and toolbar follow the page. Motion: when a chart first appears, bars grow
from the zero line and lines draw themselves (`duration-slow`); later data, size and theme changes
do not animate, and reduced motion turns it off. A donut replays its entrance for every new set of
parts: the ring sweeps in clockwise from 12 o'clock over the track (1100ms, ease in and out), the
centre total counts up in step and the list rows follow 70ms apart; new values for the same parts
only count the total from the last figure. `--vd-donut-delay` (default 0) holds the entrance back.
The running figure is hidden from assistive technology, which reads the exact total. Forced colors: series
hues are kept (`forced-color-adjust: none`) while legend and table carry identity as text.

A donut is the exception to the table twin: its ring and tooltip are hidden from assistive
technology and its list, always visible, is the data: every part's name, value and share in order
of size, read as "Продукти: 12 840 ₴, 49%". Hovering only pairs ring and list visually, so it
needs no keyboard equivalent. Shares are whole percents; a part that would round to 0 reads "<1%".

## Component tokens

`--vd-chart-range-fill` → color-fill (`accent` tone: color-action-subtle);
`--vd-chart-surface` (gaps, rings) → color-surface; `--vd-chart-grid` → color-border;
`--vd-chart-axis` → color-text-muted; `--vd-donut-size` 12rem (ring diameter, shrinks to fit);
`--vd-donut-track` (empty ring) → color-fill; `--vd-donut-delay` (entrance delay) → 0ms; `--vd-chart-band` → color-fill; `--vd-chart-crosshair` →
color-border-strong; `--vd-chart-area-opacity` 0.12; `--vd-sparkline-ink` → color-text-subtle;
`--vd-sparkline-block-size` → space-8.

## Adapter notes

Internal math (`core/chart-math.ts`, no Angular): `vdLinearScale`, `vdNiceTicks`, `vdBands`, `vdNearestIndex`,
`vdStack`, `vdExtent`, `vdBarPath`, `vdLinePath`, `vdAreaPath`, `vdDonutSlices`, `vdDonutAngles`,
`vdArcPath`, `vdHitRect`, `vdNearestSeriesDot`, `vdAxisLabelWidth`, `vdKeepInside`, `vdTruncateLabel`,
`vdLabelEvery`. Angular: `@vadem/ui/chart` exports `VdBarChart`, `VdLineChart`, `VdDonutChart`,
`VdSparkline`, `VdChartFrame` and the shared math helpers. Experimental `VdHeatmap` and `VdScatterChart`
live in `@vadem/ui/heatmap` and `@vadem/ui/scatter-chart` so `@vadem/ui/chart` stays within its 16 KB gzip budget.
