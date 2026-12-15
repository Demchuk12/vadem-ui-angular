# Vadem UI handoff for Antigravity

Snapshot date: 2026-12-15. Source branch: `main`. Base commit:
`88ef57120cff926b723176b3b5a5121da01415c1`. This snapshot includes the live
working tree, including its modified and untracked project files. The local
checkout has its own Git branch. The ZIP contains the same working files and
can be opened independently of Git.

## Start here

Read [AGENTS.md](AGENTS.md), [CLAUDE.md](CLAUDE.md), the
[project brief](docs/PROJECT_BRIEF.md) and the [design workflow](docs/DESIGN_WORKFLOW.md)
before editing. The [portable engineering notes](handoff/skills/) mirror the
frontend, architecture and Angular guidance used for this work. Discuss work
with Vasyl in Ukrainian. Keep code and project documentation in English.

Use Node 24 and the locked dependencies. The source workspace used Angular
22.2.1, TypeScript 6.0.3 and RxJS 7.8.2.

```sh
npm ci
npm start
```

Open [the gallery](http://localhost:4200/) or
[Schedule in the Workshop](http://localhost:4200/workshop/schedule).
Select **У продукті** to exercise the product examples.
Use `npm run start:site` for the separate presentation site.

## What is in the snapshot

- Angular library in [projects/ui](projects/ui/), gallery and product examples
  in [projects/demo](projects/demo/), and presentation site in [projects/site](projects/site/).
- Gallery and Workshop built around searchable navigation, shared live examples
  and a property inspector. The eight product scenarios cover access, files,
  planning, actions, navigation, reporting, a game session and release notes.
  Their registry is [workshop-scenarios.ts](projects/demo/src/app/pages/workshop-scenarios.ts).
- The approved visual direction uses Forest as the default accent, the B
  surface treatment, compact operational tables, Manrope and JetBrains Mono,
  with restrained motion and reduced-motion support. See
  [DECISIONS.md](DECISIONS.md), especially D143 and D146–D160, and the
  [design plan](docs/DESIGN_PLAN.md).
- Schedule work includes mobile Day event readability, a scrollable Week with
  pinned day headers and hours, Month event counts and larger date buttons,
  and localized event details with keyboard focus handling. Read the
  [Schedule contract](specs/schedule.md) and
  [visual scenarios](e2e/visual/workshop-product.visual.spec.ts).
- Reviewed [visual baselines](e2e/visual/__screenshots__/) cover the gallery,
  the eight Workshop scenarios, mobile RTL and the calendar states in light
  and dark themes.

## Verification and continuation

The last verified baseline before packaging was 86/86 visual regression
tests in the project's Playwright Docker image and 12/12 Schedule E2E tests
including axe. The full visual suite passed on the final run. An earlier run
had a transient timeout in the light Input screenshot.
The handoff checkout was also verified with a fresh `npm ci` and
`npm run build -- demo --configuration development`.

```sh
npm run visual -- --update-snapshots=none --workers=3
npx playwright install chromium
npm run e2e -- e2e/schedule.spec.ts
```

For a subsequent UI task, reproduce the current state first and work one
interaction at a time. Exercise keyboard and touch, light and dark, and
narrow RTL where applicable. Preserve the existing public contracts and
record design decisions in `DECISIONS.md`. If calendar work resumes, verify the
full date-to-event-details flow before expanding the scope. Use the existing
approval rules for dependencies, tokens and new features.

The package contains project source, configuration, fixtures and baselines.
It omits installed dependencies, build output, local credential files and
personal application data.
