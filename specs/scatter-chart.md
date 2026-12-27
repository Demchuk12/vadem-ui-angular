# Scatter chart

Status: experimental · Pattern: SVG figure with a data-table twin; method: dataviz

`vd-scatter-chart` plots paired numeric `(x, y)` observations on two linear axes with nice ticks
(not forced to zero). Intended for up to **500 points** across all series.

## Anatomy

```html
<vd-scatter-chart class="vd-scatter-chart" [data-interactive]>
  <vd-chart-frame class="vd-chart">
    <figure class="vd-chart__figure" aria-labelledby="title-id" [aria-busy] [data-loading]>
      <figcaption class="vd-chart__head">
        <span class="vd-chart__title" id="title-id">Затримка і надійність</span>
        <span class="vd-chart__description">Окремі вузли за регіонами</span>
      </figcaption>
      <div class="vd-chart__toolbar">
        <ul class="vd-chart__legend" role="list">
          <li class="vd-chart__legend-item">
            <svg class="vd-scatter__legend-mark" aria-hidden="true">
              <path class="vd-scatter__legend-shape" data-series="1" />
            </svg>
            Київ
          </li>
        </ul>
        <button class="vd-chart__table-toggle" aria-pressed aria-controls="table-id">
          Таблиця даних
        </button>
      </div>
      <div class="vd-chart__plot">
        <svg class="vd-chart__svg vd-scatter__svg" role="group" aria-labelledby="title-id">
          <g class="vd-chart__grid" aria-hidden="true" />
          <g class="vd-chart__axis" aria-hidden="true" />
          <g class="vd-chart__marks" aria-hidden="true">
            <path class="vd-scatter__point" data-series="1" data-shape="circle" />
          </g>
          <g class="vd-chart__hits">
            <circle
              class="vd-chart__hit vd-scatter__hit"
              role="img|button"
              tabindex="0|-1"
              data-index="0"
              aria-label="Київ, edge-2: Затримка, мс 120, Успішність, % 99,7"
            />
          </g>
        </svg>
        <div class="vd-chart__tooltip vd-scatter__tooltip" aria-hidden="true">…</div>
      </div>
      <div class="vd-chart__table-wrap" role="region" id="table-id">
        <table class="vd-chart__table">
          …
        </table>
      </div>
    </figure>
  </vd-chart-frame>
</vd-scatter-chart>
```

## Props

| Name        | Type                                                                     | Default                    | Notes                                                                |
| ----------- | ------------------------------------------------------------------------ | -------------------------- | -------------------------------------------------------------------- |
| title       | string                                                                   | required                   | Figure name (not left as a native `title` tooltip on the host)       |
| description | string                                                                   | —                          | Caption: unit, scope                                                 |
| series      | `{ name: string; points: { x: number; y: number; label?: string }[] }[]` | `[]`                       | Up to 500 points total; non-finite coordinates are skipped           |
| height      | number (px)                                                              | 240                        | Plot height including axis band                                      |
| xFormat     | `(n: number) => string`                                                  | Intl in locale             | X tick, tooltip, accessible name and table formatter                 |
| yFormat     | `(n: number) => string`                                                  | Intl in locale             | Y tick, tooltip, accessible name and table formatter                 |
| xLabel      | string                                                                   | locale: `chart.xLabel`     | X axis caption, tooltip/ARIA coordinate label and table header       |
| yLabel      | string                                                                   | locale: `chart.yLabel`     | Y axis caption, tooltip/ARIA coordinate label and table header       |
| loading     | boolean                                                                  | false                      | Refetch: previous render muted, `aria-busy`; same rule as line chart |
| tableLabel  | string                                                                   | locale: `chart.tableLabel` | Data table toggle name                                               |
| interactive | boolean                                                                  | false                      | Enables pointer cursor, `role="button"`, click/tap and Enter/Space   |

## Events

| Name       | Payload                                       | When                                                                                      |
| ---------- | --------------------------------------------- | ----------------------------------------------------------------------------------------- |
| pointClick | `{ seriesIndex: number; pointIndex: number }` | Only when `interactive` is true: click/tap within 24px of a point or Enter/Space on focus |

## Color & marks

One series uses the accent; multiple series use `--vd-color-chart-1..8` in fixed order and also
differ by marker shape (`circle`, `square`, `triangle`, `diamond`) so series stay distinguishable
in grayscale and forced colors. Marks are 8px across with a 2px `--vd-chart-surface` ring. Both
axes use nice ticks not forced to zero. Legend appears for 2+ series and mirrors both slot color
and marker shape. Entrance fades marks in once under `prefers-reduced-motion: no-preference`.

## Interaction & keyboard

Pointer movement highlights the nearest point within **24px** by Euclidean distance and shows its
tooltip; moving further than 24px or leaving hides it.

| Key                    | Action                                                            |
| ---------------------- | ----------------------------------------------------------------- |
| Tab                    | One stop for the chart (the current point)                        |
| ArrowLeft / ArrowRight | Move through all points ordered by `x` then `y` across all series |
| ArrowUp / ArrowDown    | Same traversal as Left / Right                                    |
| Home / End             | First or last point in `x`-then-`y` order                         |
| Enter / Space          | Emit `pointClick` when `interactive` is true                      |

## ARIA contract

Figure named by its title (`aria-labelledby`); SVG has `role="group"`; each point hit target is
`role="img"` (or `role="button"` when `interactive` is true) with its series, optional label and
formatted coordinates as its accessible name. The data table lists every point in the same
`x`-then-`y` order. Plot geometry stays LTR in RTL pages.

## Component tokens

Shares `--vd-chart-surface`, `--vd-chart-grid`, `--vd-chart-axis`, `--vd-chart-crosshair` and
`--vd-color-chart-1..8` from `specs/chart.md`.

## Adapter notes

Core (`projects/ui/scatter-chart/src/core/scatter.ts`, no Angular): `vdScatterShape`,
`vdScatterMarkerPath`, `vdScatterOrder`, `vdScatterExtent`, `vdNearestScatterPoint`.
Angular: `@vadem/ui/scatter-chart` exports `VdScatterChart` and reuses `VdChartFrame` and math
helpers from `@vadem/ui/chart`.
