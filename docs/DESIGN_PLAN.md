# Vadem design and interaction plan

## 1. Compare directions

Use the same Ukrainian Dashboard incident and Members directory at 1440 and 390 CSS pixels in both themes. Keep Manrope, JetBrains Mono, the current accent and the same fixture order. Compare how quickly a reader can locate the failed deployment, open logs, find a member and identify the invitation action.

- A / Precision uses compact rows, open tables and short section gaps.
- B / Soft Modern uses raised surfaces, larger type and generous row spacing.
- C / Module pairs the incident with the page title, marks the failed row and groups directory actions by task.

Selected on 2026-12-13: Module with Precision table density and selective Soft Modern elevation (D143). The first slice uses existing tokens on Dashboard and Members. The comparison is a visual prototype. Validate interactions separately in the running app.

## First implementation slice

- Dashboard and Members use the selected composition and compact wide tables.
- The demo sidebar groups its content in a named landmark.
- Select regression coverage includes projected text, reordered options and pointer-to-keyboard focus at 390px.
- Remaining foundation work includes comparison of accent hues and typography across forms, overlays and charts.

## Delivery order

| Phase | Scope | Acceptance |
| --- | --- | --- |
| 2. Foundations | Compare type hierarchy, surface contrast, radii, spacing and accent in both themes | Headings and primary actions remain clear in grayscale. Keep consumer theme overrides working. |
| 3. Controls | Button, Input, Select, Checkbox, Switch, Badge | Fix stale projected labels and keyboard order after reordering in Select. Cover each regression and check shared listbox consumers. |
| 4. Work surfaces | Table, Navigation, Menu, Dialog, Card, Tabs | Resolve the sidebar axe region finding in the demo shell. Check focus return, sorting and touch actions. |
| 5. Data | Charts, Stat, Progress, Meter | Verify exact values, long labels, keyboard access and readability without color. |
| 6. Complex flows | Kanban, Schedule, Calendar, MultiSelect, Autocomplete | Exercise changing data, empty results, cancellation and keyboard alternatives to dragging. |
| 7. Composition | Dashboard, Members, Settings, Login | Keep incident details and member search easy to reach. Separate demo fault simulation from daily actions. Verify loading, error, retry and success. |
| 8. Release review | Demo, library and consumer | Run builds, lint, unit, interaction, axe, visual and package checks. Review browser coverage and report gaps. |

For each implementation slice review dark and light screenshots, mobile and RTL layouts, long Ukrainian content, keyboard focus and reduced motion. Record non-obvious decisions and update affected specs before accepting visual baselines.
