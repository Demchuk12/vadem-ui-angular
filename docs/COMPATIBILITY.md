# Compatibility and public API policy

What `@vadem/ui` 1.x supports and promises. The status in each `specs/<component>.md` says how far
the promise covers that component.

## Tested with

| What       | Version                                                             |
| ---------- | ------------------------------------------------------------------- |
| Angular    | 22.2.1                                                              |
| Node.js    | 24                                                                  |
| TypeScript | 6.0.3                                                               |
| Browsers   | Chromium 153, Firefox 155 and WebKit 26.6, all from Playwright 1.63 |
| By hand    | the table at the end of [`MANUAL_CHECKS.md`](MANUAL_CHECKS.md)      |

## Supported environment

- Angular: `^22.2.0` for `@angular/common`, `@angular/core`, and `@angular/forms`.
  Do not force installation into a different major and assume compatibility.
- Development/release toolchain: Node.js 24 and the npm version in root `packageManager`.
  The isolated consumer uses the top-level Angular/build versions installed by the lockfile.
  This is a reproducible starting point, not proof of every version in the peer range.
- Intended browser targets: the last two Chrome/Edge/Firefox versions and Safari 26+.
  Every change is tested in the Chromium, Firefox and WebKit builds of Playwright; touch gestures and
  the real clipboard only in Chromium. Playwright's WebKit is not Safari: actual Safari and
  screen readers are checked by hand with `docs/MANUAL_CHECKS.md`, which records what was checked.
  CI checks server rendering in Node (`npm run check:ssr`) and hydration in Chromium
  (`npm run check:hydration`).
- Known differences between browsers, all native behavior: without the `overlay` property (Firefox,
  Safari) dialogs, popovers and menus close at once instead of fading out; in Safari the arrow keys
  stop at the ends of a radio group or segmented control instead of wrapping; the segments of a time
  input step by one minute in Firefox.
- English is the default library locale; Ukrainian is included. Applications own their
  content, document language/direction, Angular locale configuration, and persistence.

## Public API

The package's documented export paths and the symbols they export are the consumer API.
For example, `VdDataTable` comes from `@vadem/ui/table`; `@vadem/ui/data-table` does not exist.
Documented selectors, inputs/outputs/models, CSS customization hooks and state attributes,
locale keys, and keyboard/accessibility contracts are also part of the intended stable API.

Among tokens, the semantic and component custom properties are public, and so are the ramp
curves `--vd-l-*` and `--vd-c-*` and the hue/chroma knobs (`--vd-hue-*`, `--vd-chroma-*`), so
applications can build their own ramps on the same curve. Step values may be retuned in minor
releases; the step names do not change without a major release. Other primitives are internal.

Helpers an application can call on its own data are public. The following exports exist only
for other entry points and fall outside the compatibility promise: `@vadem/ui/keyboard`,
`VdTooltipController`, `VD_TOOLTIP_DEFAULTS`, `vdCalendarKey`, `vdClampDate`, `vdFirstDayOfWeek`,
`vdWeekdayNames`, `vdNgControlState` and `vdUniqueId`. Do not import source files or generated
`fesm2022` or `types` paths directly.
Exports that start with `ɵ` are private in the same way.

An output in the present tense (`cardMove`, `fileRemove`, `clear`, `dismiss`) asks the application
to do something. An output in the past tense (`canceled`, `copied`, `closed`) reports what
already happened.

## API snapshot

`docs/api-surface.json` records every entry point's exports and each exported component or
directive's selector, inputs (`!` = required) and outputs, read from the built types. CI and the
publish workflow run `npm run check:api` after `build:ui` and fail on any difference. After an
intentional change run `npm run update:api`, review the diff, and describe it in `CHANGELOG.md`
(removing or renaming a stable entry is a breaking change). It does not cover CSS hooks, tokens, locale
keys or behavior; those stay governed by the specs.

## Version changes

The status in each spec sets the compatibility promise:

- **Stable** components accept breaking changes only in a major version.
- **Experimental** components are tested but may change in a minor version. Document these changes in `CHANGELOG.md`.

A status under a feature heading applies to that feature alone.
Provide migration guidance and deprecations before removals where practicable.

The library package manifest is the release version source. Synchronize `VD_VERSION` with
it; `check:package` rejects mismatches. The workspace root's private package version does
not control the npm library version. Never overwrite or pretend to repair an existing npm
version: ship a new version through the publishing workflow.

See [the 1.0 roadmap](ROADMAP_1_0.md), [usage guide](GETTING_STARTED.md), and
[publishing checks](PUBLISHING.md) for scope, examples, and validation commands.

## License

The owner selected MIT for Vadem's own code on 2026-10-21. The root LICENSE and package
metadata record that choice, and the build copies it into the npm artifact. Third-party
fonts, icons, and vendored design skills retain their original licenses/notices. Older
npm versions are immutable and do not gain a LICENSE file from a later source change.
