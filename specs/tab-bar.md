# Tab bar

Status: experimental · Pattern: native `<nav>` with links

The main sections of an application at the bottom of a phone screen: three to five items, optionally
with one main action. It is navigation, not the ARIA tabs pattern; for panels on one page use Tabs.

## Anatomy

```html
<nav class="vd-tab-bar" aria-label="Main" data-sticky>
  <a class="vd-tab-bar__item" href="/" aria-current="page"><vd-icon />Overview</a>
  <button class="vd-button vd-tab-bar__action" type="button" aria-label="Add"><vd-icon /></button>
  <button class="vd-tab-bar__item" type="button" aria-haspopup="menu"><vd-icon />More</button>
</nav>
```

## Props

| Name     | Type      | Default | Notes                                                                          |
| -------- | --------- | ------- | ------------------------------------------------------------------------------ |
| `sticky` | `boolean` | `false` | Stays at the bottom edge of the scrolling page and adds the phone's safe area. |

## Slots / content

- `item`: a link, or a button that opens a menu. One icon and a short label.
- `action`: one icon-only primary Button. Its place follows the DOM order.

## States

| State         | Reflected as                                                       |
| ------------- | ------------------------------------------------------------------ |
| current       | `aria-current` other than `false`: text color and the block marker |
| hover, active | Text color                                                         |
| focus-visible | Focus ring inside the bar                                          |
| open          | `aria-expanded="true"` on a menu button: text color                |

## Keyboard

Native: `Tab` between items, `Enter` follows a link.

## ARIA contract

- The application names the `nav` and sets `aria-current="page"` on the current link.
- Labels stay visible; an icon alone does not name a section. The icon is decorative.
- Every item is at least 48px high. Long labels are cut with an ellipsis, so keep them to one word.

Place a sticky bar last in the page container, and give that container the height of the viewport, so
that the bar also sits at the bottom of a short page. Content is never covered. Hide it on wide
screens in the application, where the sidebar takes over.

## Component tokens

`--vd-tab-bar-bg` → color-surface; `--vd-tab-bar-border` → color-border;
`--vd-tab-bar-fg` → color-text-muted; `--vd-tab-bar-fg-current` → color-text;
`--vd-tab-bar-marker` → color-action; `--vd-tab-bar-item-height` → control-height-lg.

## Adapter notes

Angular: `VD_TAB_BAR` from `@vadem/ui/tab-bar`: `nav[vdTabBar]`, `a[vdTabBarItem]`,
`button[vdTabBarItem]`, `button[vdTabBarAction]` (next to `vdButton`). With the router use
`routerLinkActive ariaCurrentWhenActive="page"`. A menu button takes `vdMenuTrigger`.
