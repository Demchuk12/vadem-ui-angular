# Vadem UI: roadmap to 1.0

Approved by the owner on 2026-12-23. Replaces the proposal of 2026-10-21, which was written at 0.0.2.

## What 1.0 is

A stable base for the owner's five Angular applications, with honest public documentation. It is a
promise about compatibility, not a number of components. Matching the size of other libraries and
promotion are not goals.

| Question               | Decision                                                                                                    |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| Frameworks             | Angular only. React, Vue and Svelte come after 1.0. `core/` stays private, so they cannot break it.         |
| New components         | None after 0.13, unless an application cannot move to the library without one.                              |
| Removing components    | None. A component without full evidence ships as `experimental`.                                            |
| Proof                  | The CRM and Kopiychyna run on the release candidate before 1.0. The other applications upgrade later.       |
| Browsers               | Firefox and WebKit tests must pass and block merging, like Chromium.                                        |
| Safari, screen readers | The owner walks through a short script on the devices at hand. What was not checked is listed as unchecked. |

## Stability

- `stable`: used in one of the applications, or passed the full check: keyboard, axe, a screen reader
  and three browsers. Breaking changes need a major version.
- `experimental`: works, is tested, may change in a minor version. The changelog says how to migrate.

The first line of every spec holds the status, and the site shows it.

## Releases

| Release      | Work                                                                                                                              | Done when                                                             |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `0.11.3`     | Defects from the audit, server rendering check                                                                                    | #6 merged                                                             |
| `0.12`       | One height per size, neutral chips, date picker inputs                                                                            | #7 merged                                                             |
| `0.13`       | Amount input, item list, page header, tab bar, remote combobox search, table row link                                             | Last release with new components                                      |
| `0.14`       | Firefox and WebKit: fix real defects, limit Chromium-only tests to Chromium, make both engines required                           | All browser jobs pass and block merging                               |
| `0.15`       | Hydration check in a browser, package size budget, status of every component, API review and the last breaking changes with notes | No `draft` left; the size and hydration checks run in CI              |
| `1.0.0-rc.1` | CRM and Kopiychyna move to the candidate; manual check on real devices                                                            | Both applications work without patches to the library; findings fixed |
| `1.0.0`      | Migration notes, support table                                                                                                    | All gates below pass                                                  |

The owner merges and publishes each release.

## Gates for 1.0

- [x] Every spec says `stable` or `experimental`, with evidence.
- [x] Lint, unit, package, API, server rendering, hydration, size, consumer, visual and browser checks
      pass in CI. Chromium, Firefox and WebKit are all required: the publish workflow refuses a commit
      without a successful CI run. `main` has no branch protection, so a merge is not blocked.
- [x] The CRM and Kopiychyna build and pass their own tests on the release candidate. The CRM frontend
      has no tests; 13 of its screens were compared with the previous version instead.
- [ ] The manual script is filled in: device, browser, screen reader, result, or "not checked". The
      owner tested and approved the release; devices and screen readers were not recorded.
- [x] `COMPATIBILITY.md` names the tested Angular, Node and browser versions and nothing more.
- [x] No known defect that loses data, blocks the keyboard or breaks installation.

## After 1.0

- Patches fix, minors add, majors break. Deprecate in a minor before removing in a major.
- A new Angular major is added to the peer range in a minor version, after all checks pass on it.
- The limit on new components ended with 1.0 (D180). The library stays general-purpose and grows on its
  own: a new component does not need an application that asks for it.
- Applications upgrade only when the owner asks for it, separately from library releases.
- Candidates: a React adapter, virtualization, tree select, rich text, Gantt, chat.
