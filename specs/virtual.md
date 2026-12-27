# Virtual

Status: experimental · Pattern: native scroll viewport with equal-height rows

Use pagination below about 200 rows. For large collections, windowing bounds the DOM,
but browser find (Ctrl+F), printing and select-all copy see only rendered rows. Offer
application search or a full export when these operations matter.

## Anatomy and props

Give the viewport a bounded height, overflow auto and an accessible name. Use one
vertical sequence in normal flow, optionally after a toolbar, caption or header.
Render an empty aria-hidden spacer, the slice [start, end), then another spacer.
Give the spacers exactly before and after pixels respectively, without padding,
borders, markers, gaps or margins. Native li or div spacers need only a height binding.
A table needs a spanning cell too, so the consumer owns the markup in both cases.
See [Long tables](table.md#long-tables).

- vdVirtual is the required total number of data rows (nonnegative integer).
- vdVirtualRowHeight is the required positive estimated border-box height in pixels.
- vdVirtualRow on each rendered row takes its absolute zero-based index in the current
  ordered results. Track by stable identity. All rows must have the same height, with
  no vertical gaps. Use white-space: nowrap and overflow: hidden with text-overflow:
  ellipsis on constrained text. Wrapping or mixed heights cause spacer drift, skipped
  rows and inaccurate jumps.
- start, end (exclusive), before and after are read-only. Internal overscan includes
  controls just outside the viewport. scrollToIndex(index) reveals a zero-based row
  with minimal vertical movement, allowing for sticky content above it.

## States and events

Native scroll and resize update the window. A measured row replaces the estimate.
When height changes, preserve the fractional row position. Empty results have zero
spacers. Shrinking results clamps the range. Sorting keeps the scroll position unless
the application moves it. No custom events, visual states or component tokens.

## Keyboard and ARIA

The viewport is focusable. Arrows, Page Up/Down, Home and End scroll natively.
Tab and Shift+Tab follow DOM order. Focusing a row control reveals its row and
replenishes overscan in both directions. When scrolling would remove a focused row,
focus moves to the viewport without scrolling back. This keeps focus local and the
DOM bounded even after a long jump. No smooth motion or horizontal repositioning.

For tables use one header row (aria-rowindex="1"). The consumer sets aria-rowcount
to the total data count plus one. Data tr elements receive aria-rowindex = index + 2.
Other elements retain native semantics. For lists the consumer can supply aria-posinset
and aria-setsize. Keep spacers hidden from assistive technology.

## Adapter notes

Import VdVirtual and VdVirtualRow from `@vadem/ui/virtual`. Reference the container
as `#v="vdVirtual"` and render `rows().slice(v.start(), v.end())`. The server and
initial client use a 400px viewport and the estimated height. Observation starts
after rendering. Use identical initial data and dimensions during hydration.
