# Hover card

Status: experimental · Pattern: native link with supplementary manual popover.

## Anatomy and API

Place the panel immediately after its link in DOM order. Give the link its own descriptive
text and real href. Supply arbitrary preview content, including optional links or buttons,
without autofocus. Essential content and actions must be available on the linked page.

    <a href="/people/1" [vdHoverCardTrigger]="card">Olena</a>
    <div vdHoverCard #card="vdHoverCard" placement="bottom">Profile preview</div>

The required trigger input references one panel. Placement is bottom (default), top, start
or end. The panel uses popover="manual", .vd-popover, data-placement and Popover's
--vd-popover-* tokens, anchor positioning and flipping. No custom events.

## Interaction and ARIA

Mouse or pen opens after 500 ms. Leaving gives 120 ms to cross the gap. Hover or focus
in either element keeps the preview open. Keyboard focus on the link opens immediately.
Tab and Shift+Tab follow DOM order, including controls in the open panel. Blur outside
both without hover, pressing the link, scrolling the link out of view or Escape dismisses.
Escape leaves focus on the link, returning it there if a panel control had focus.
Touch and Enter follow the native link. No click cancellation or focus trap.

The link keeps its native name and semantics. The preview is ordinary adjacent content,
with no tooltip or dialog role, automatic description, popup or expanded state. It is
not a disclosure control. No announcement of the preview is guaranteed.

## Adapter notes

Angular exports VdHoverCard, VdHoverCardTrigger and VD_HOVER_CARD. Browser listeners
and anchoring are installed after render. SSR leaves the panel closed.
