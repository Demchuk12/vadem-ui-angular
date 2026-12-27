# Heatmap

Status: experimental · Pattern: SVG matrix figure with a data-table twin; method: dataviz

`vd-heatmap` shows a matrix of numeric values across named rows and columns using five monotonic
steps of the accent hue over the surface. Colour is never the only carrier: every cell has a
spoken name, a hover/focus tooltip and a full data-table twin.

## Anatomy

```html
<vd-heatmap class="vd-heatmap" [data-interactive]>
  <vd-chart-frame class="vd-chart">
    <figure class="vd-chart__figure" aria-labelledby="title-id" [aria-busy] [data-loading]>
      <figcaption class="vd-chart__head">
        <span class="vd-chart__title" id="title-id">Активність за годинами</span>
        <span class="vd-chart__description">Середня кількість запитів</span>
      </figcaption>
      <div class="vd-chart__toolbar">
        <div class="vd-heatmap__legend" aria-hidden="true">
          <span class="vd-heatmap__bound">0</span>
          <span class="vd-heatmap__swatches">
            <span class="vd-heatmap__swatch" data-step="1"></span>
            …
            <span class="vd-heatmap__swatch" data-step="5"></span>
          </span>
          <span class="vd-heatmap__bound">120</span>
        </div>
        <button class="vd-chart__table-toggle" aria-pressed aria-controls="table-id">
          Таблиця даних
        </button>
      </div>
      <div class="vd-chart__plot">
        <div class="vd-heatmap__scroll" [data-scrollable]>
          <svg class="vd-chart__svg vd-heatmap__svg" role="group" aria-labelledby="title-id">
            <g class="vd-chart__marks" aria-hidden="true">
              <rect class="vd-heatmap__cell" data-step="3" />
            </g>
            <g class="vd-chart__axis" aria-hidden="true" />
            <g class="vd-chart__hits">
              <rect
                class="vd-chart__hit vd-heatmap__hit"
                role="img|button"
                tabindex="0|-1"
                data-row="0"
                data-col="0"
                aria-label="Пн, 09:00: 42"
              />
            </g>
          </svg>
        </div>
        <div class="vd-chart__tooltip vd-heatmap__tooltip" aria-hidden="true">…</div>
      </div>
      <div class="vd-chart__table-wrap" role="region" id="table-id">
        <table class="vd-chart__table">
          …
        </table>
      </div>
    </figure>
  </vd-chart-frame>
</vd-heatmap>
```

## Props

| Name        | Type                    | Default                    | Notes                                                               |
| ----------- | ----------------------- | -------------------------- | ------------------------------------------------------------------- |
| title       | string                  | required                   | Figure name (not left as a native `title` tooltip on the host)      |
| description | string                  | —                          | Caption: unit, period                                               |
| rows        | `string[]`              | `[]`                       | Row labels (y-axis)                                                 |
| columns     | `string[]`              | `[]`                       | Column labels (x-axis, thinned to prevent overlap)                  |
| values      | `(number \| null)[][]`  | `[]`                       | Matrix ordered rows first (`values[row][column]`); `null` = missing |
| format      | `(n: number) => string` | Intl in locale             | Tooltip, legend bounds, accessible names and data table             |
| loading     | boolean                 | false                      | Refetch: previous render muted, `aria-busy`                         |
| tableLabel  | string                  | locale: `chart.tableLabel` | Data table toggle name                                              |
| interactive | boolean                 | false                      | Enables pointer cursor, `role="button"`, click/tap and Enter/Space  |

## Events

| Name      | Payload                                                  | When                                                                         |
| --------- | -------------------------------------------------------- | ---------------------------------------------------------------------------- |
| cellClick | `{ row: number; column: number; value: number \| null }` | Only when `interactive` is true: click/tap on a cell or Enter/Space on focus |

## Color & marks

Five steps of one hue derived from the accent over `--vd-color-surface` with `color-mix(in oklch, …)`,
monotonic in lightness in both themes (darker toward the max in light theme, brighter toward the max
in dark theme). Steps are quantized over `min..max` of finite values; when all finite values are
equal, every cell receives the middle step (`3`). Missing (`null`) cells render as outlined empty
cells (`data-empty`) and read `"—"`. The legend shows the five steps between the formatted `min` and
`max` bounds.

At narrow viewports (e.g. 320px), the plot scrolls horizontally inside `.vd-heatmap__scroll`
(`data-scrollable`) only when cells would otherwise fall under 16px wide.

## Keyboard

| Key         | Action                                             |
| ----------- | -------------------------------------------------- |
| Tab         | One stop for the whole matrix (the active cell)    |
| Arrow keys  | Move one cell in any of the four directions        |
| Home / End  | Move to the first or last column in the same row   |
| Ctrl+Home   | Move to the top-start corner `(0, 0)`              |
| Ctrl+End    | Move to the bottom-end corner `(lastRow, lastCol)` |
| Enter/Space | Emit `cellClick` when `interactive` is true        |

## ARIA contract

Figure named by its title (`aria-labelledby`); SVG has `role="group"`; each cell hit target is
`role="img"` (or `role="button"` when `interactive` is true) with `aria-label="<row>, <column>: <value>"`
(`"—"` for `null`). Tooltip is visual only (`aria-hidden="true"`). Plot geometry stays LTR in RTL
pages; chrome, legend and data table follow the page direction.

## Component tokens

`--vd-heatmap-accent` → `light-dark(--vd-color-action, --vd-color-focus)`;
`--vd-heatmap-step-1..5` → `color-mix(in oklch, --vd-heatmap-accent 16%|34%|54%|74%|92%, --vd-color-surface)`.

## Adapter notes

Core (`projects/ui/heatmap/src/core/heatmap.ts`, no Angular): `vdHeatmapRange`, `vdHeatmapStep`,
`vdHeatmapMove`, `vdHeatmapLayout`. Angular: `@vadem/ui/heatmap` exports `VdHeatmap` and reuses
`VdChartFrame` and axis helpers from `@vadem/ui/chart`.
