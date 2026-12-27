# Gallery

Status: experimental · Pattern: native list of buttons and full-screen modal Dialog.

## Anatomy and API

vd-gallery accepts items (required readonly array of { src: string, alt: string,
thumbnail?: string, caption?: string }) and two-way index (zero-based number or null,
default null for closed). indexChange reports changes. Empty arrays render nothing and
close the viewer. Shorter lists clamp the index. Supply meaningful alt text for each
button and full image. The thumbnail defaults to src. No slots.

## States, keyboard and ARIA

Tab to a thumbnail and press Enter or Space to open. Dialog supplies modality, Tab
containment and Escape. Close receives initial focus. Closing restores the last viewed
thumbnail when available. Previous and next stay focusable with aria-disabled at the
ends and never wrap. Horizontal arrows mirror in RTL. Home and End jump to the ends.
A single horizontal swipe changes the image. Vertical scrolling and pinch zoom remain native.

The named dialog announces the localized position and loading or error status. Only the
current image and its immediate neighbours are requested by the viewer. The figure
reflects loading, ready or error in data-state. A new source replaces the image element.
The optional caption remains readable on error. Navigation stays available.

## Tokens and adapter notes

Uses Dialog, Icon and Button, --vd-gallery-gap (space-3), --vd-gallery-thumbnail
(space-24) and --vd-gallery-radius (radius-control). Angular VdGallery uses the gallery
locale section for title, closeLabel, previousLabel, nextLabel, positionText, loadingText
and errorText. Native modal activation happens only in the browser.
