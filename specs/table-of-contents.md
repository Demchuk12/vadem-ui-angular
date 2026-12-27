# Table of contents

Status: experimental · Pattern: named native navigation landmark with an ordered list.

## Anatomy and API

vd-table-of-contents accepts items (required readonly array of { id: string, label: string,
level?: 1 | 2 | 3 }) in reading order with unique heading ids. Level defaults to 1 and
controls indentation. The optional label names the landmark (locale tableOfContents.label).
No slots or output events. Each nav > ol > li > a targets the current path and query
with the encoded id as fragment, independent of the base path.

## States, keyboard and ARIA

The last heading at or above the reading line near the top of the scrollport gets
aria-current="location" on its link and the Navigation List block marker. Before the first
heading, use the first available one. At the bottom select the last, even for short sections.
Missing targets retain their links but never become current. Without targets or on the
server no link is current. Tab, Shift+Tab, Enter, history and scrolling are browser-owned.
The page chooses smooth scrolling and scroll margins.

## Tokens and adapter notes

Uses Navigation List tokens and --vd-table-of-contents-indent (space-4) on nested levels.
Angular VdTableOfContents measures after render, on item changes, scroll and resize.
