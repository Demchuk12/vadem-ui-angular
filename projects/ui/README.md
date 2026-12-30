# Vadem UI

[![npm](https://img.shields.io/npm/v/@vadem/ui)](https://www.npmjs.com/package/@vadem/ui)
[![CI](https://github.com/Demchuk12/vadem-ui-angular/actions/workflows/ci.yml/badge.svg)](https://github.com/Demchuk12/vadem-ui-angular/actions/workflows/ci.yml)

A modern Angular component library for forms, dashboards, and data-rich applications.
Vadem combines a consistent visual language with native HTML semantics, reusable CSS
design tokens, and components built with standalone APIs, signals, and OnPush change detection.

## Features

- **Components for everyday product UI:** buttons, form controls, selects, calendars,
  dialogs, notifications, navigation, tables, charts, and file interactions.
- **Dark and light themes:** a shared token system for colors, typography, spacing,
  shape, and motion, customizable through CSS custom properties.
- **Accessibility-focused interactions:** keyboard navigation, focus management,
  ARIA semantics, and support for reduced motion and forced colors where applicable.
- **Localization:** English and Ukrainian locale packs, with RTL-aware layouts and controls.
- **Angular forms:** native controls and custom value accessors where appropriate,
  with Reactive Forms and Signal Forms examples in the gallery.
- **Plain CSS:** no Tailwind or third-party UI framework; shared styles are independent
  of Angular view encapsulation.
- **Bundled assets:** self-hosted Manrope and JetBrains Mono fonts, plus a vendored Lucide
  icon subset. No runtime font or icon CDN is required.
- **Separate entry points:** import the components you need from `@vadem/ui/button`,
  `@vadem/ui/dialog`, and other component-specific paths.

## Requirements

Angular **22.2 or later within major version 22**, matching the package's peer dependencies.
Browser targets: the last two Chrome, Edge, and Firefox versions, and Safari 26+.

## Installation

```sh
npm install @vadem/ui
```

Add the shared stylesheet to your application's global CSS:

```css
@import '@vadem/ui/styles.css';
```

## Quick start

```ts
import { Component } from '@angular/core';
import { VdButton } from '@vadem/ui/button';

@Component({
  selector: 'app-root',
  imports: [VdButton],
  template: `<button vdButton variant="primary">Save changes</button>`,
})
export class App {}
```

## Themes and customization

Apply a theme to the document or a section of your application:

```html
<html data-theme="dark"></html>
```

Use `data-theme="light"` for light mode or `data-theme="auto"` to follow the system preference.
Customize the accent through the shared token:

```css
:root {
  --vd-hue-accent: 270;
}
```

## Starter screens

Generate a standalone starter screen (`list`, `record`, `form`, or `sign-in`) that becomes part of
your application code:

```sh
ng generate @vadem/ui:screen orders --type=list
```

Nested paths such as `admin/orders` place the files under `admin/orders/` and name the component
after the final segment. Existing files are never overwritten.

## Testing

`@vadem/ui/testing` (experimental) provides role- and ARIA-based helpers for unit tests (jsdom)
and browser tests without relying on internal markup or class names:

```ts
import { TestBed } from '@angular/core/testing';
import { vdInstallDomStubs, vdTesting } from '@vadem/ui/testing';

let restore: () => void;
beforeAll(() => (restore = vdInstallDomStubs()));
afterAll(() => restore());

it('submits the selected city', async () => {
  const fixture = TestBed.createComponent(CheckoutComponent);
  await fixture.whenStable();

  const ui = vdTesting(fixture.nativeElement, { settle: () => fixture.whenStable() });
  await ui.field('Email').fill('user@example.com');
  await ui.select('City').choose('Kyiv');

  expect(fixture.componentInstance.form.value).toEqual({
    email: 'user@example.com',
    city: 'kyiv',
  });
});
```

## Documentation and examples

- [Source repository](https://github.com/Demchuk12/vadem-ui-angular)
- [Component contracts](https://github.com/Demchuk12/vadem-ui-angular/tree/main/specs)
- [Demo gallery source](https://github.com/Demchuk12/vadem-ui-angular/tree/main/projects/demo)
- [Issues](https://github.com/Demchuk12/vadem-ui-angular/issues)

To explore the gallery locally, clone the repository, run `npm ci`, then `npm start`.

## Release status

Stable components change incompatibly only in a major version. Experimental ones are tested but may
change in a minor version. The status of each component is in its
[spec](https://github.com/Demchuk12/vadem-ui-angular/tree/main/specs); the promise is described in
[Compatibility](https://github.com/Demchuk12/vadem-ui-angular/blob/main/docs/COMPATIBILITY.md).

## Third-party assets

Manrope and JetBrains Mono are distributed under SIL OFL 1.1; their notices are included
in `fonts/`. Lucide icon geometry is distributed under ISC; see `LICENSE-lucide.txt`.

Getting started and copyable application examples: [usage guide](https://github.com/Demchuk12/vadem-ui-angular/blob/main/docs/GETTING_STARTED.md).

## License

Vadem's own code is licensed under the MIT License; see `LICENSE` in the package.
Third-party fonts, icon geometry, and vendored design skills retain their respective licenses
and notices; they are not relicensed by the Vadem license.
