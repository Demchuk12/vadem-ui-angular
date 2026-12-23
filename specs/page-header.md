# Page header

Status: experimental · Pattern: native `<header>` with a heading

The head of a page or a record: optional media, the title, supporting text and actions.

## Anatomy

```html
<header class="vd-page-header">
  <div class="vd-page-header__main">
    <span class="vd-page-header__media"><!-- icon, avatar --></span>
    <div class="vd-page-header__text">
      <h1 class="vd-page-header__title">Clients</h1>
      <p class="vd-page-header__description">128 active</p>
    </div>
  </div>
  <div class="vd-page-header__actions"><!-- buttons --></div>
</header>
```

## Props

None. Content decides what is shown.

## Slots / content

- `media`: icon or avatar. An icon gets a subtle square; an avatar keeps its own shape.
- `title`: a native heading. The application chooses the level.
- `description`: one or more lines, may hold badges.
- `actions`: buttons. They wrap below when the media and text would get less than 18rem.
- Anything else goes to the text column, under the title.

## States

None of its own.

## Keyboard

Native order: title, description, actions.

## ARIA contract

A `<header>` inside `<main>` is not a landmark, so no name is needed. Decorative media is hidden by the
application.

## Component tokens

`--vd-page-header-gap`, `--vd-page-header-title-size` → text-2xl (text-xl on a narrow page),
`--vd-page-header-media-size` → space-10, `--vd-page-header-media-bg` → color-fill,
`--vd-page-header-description-fg` → color-text-muted.

## Adapter notes

Angular: `VD_PAGE_HEADER` from `@vadem/ui/page-header`: `header[vdPageHeader]`, `vdPageHeaderMedia`,
`vdPageHeaderTitle`, `vdPageHeaderDescription`, `vdPageHeaderActions`. The browser tab title stays
with the application.
