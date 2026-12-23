# Item list

Status: experimental · Pattern: native `<ul>` / `<ol>`

Records in a column: operations, notifications, files, people. Each row has optional media, a title,
supporting text and something at the end. For columns of comparable data use Table; for navigation
use Navigation list; for one choice use Select.

## Anatomy

```html
<ul class="vd-item-list" role="list">
  <li class="vd-item" data-unread>
    <span class="vd-item__media"><!-- icon, avatar --></span>
    <div class="vd-item__text">
      <a class="vd-item__title vd-item__link" href="…">Groceries</a>
      <span class="vd-item__description">Yesterday · Card</span>
    </div>
    <span class="vd-item__end">−480,00 ₴</span>
    <span class="vd-item__unread" role="img" aria-label="Unread"></span>
  </li>
</ul>
```

## Props

| Part | Name          | Type      | Default                        | Notes                            |
| ---- | ------------- | --------- | ------------------------------ | -------------------------------- |
| list | `divided`     | `boolean` | `false`                        | Hairlines between square rows.   |
| item | `unread`      | `boolean` | `false`                        | Block marker and stronger title. |
| item | `unreadLabel` | `string`  | locale: `itemList.unreadLabel` | Name of the marker.              |

## Slots / content

`media`, `title`, `description`, `end`. Only the title is required. Anything else in the row goes to
the text column. `link` marks one native `<a>` or `<button>`, usually also the title: its target
covers the whole row, and other controls in the row stay above it.

## States

| State         | Reflected as                             |
| ------------- | ---------------------------------------- |
| hover         | Row fill, only when the row has a link   |
| focus-visible | Ring around the whole row, from the link |
| active        | Native `:active` fill                    |
| unread        | `data-unread` and the marker             |
| current       | `aria-current` on the link: row fill     |

Empty and loading are the application's: Empty state and Skeleton.

## Keyboard

Native. `Tab` visits the link, then the other controls in DOM order.

## ARIA contract

- The list keeps `role="list"`, which Safari drops with `list-style: none`.
- The row itself never takes a click handler or a role.
- The unread marker is an image with a name, after the row's text.

## Component tokens

`--vd-item-gap`, `--vd-item-padding-block`, `--vd-item-padding-inline`, `--vd-item-radius`,
`--vd-item-bg-hover` → color-fill; `--vd-item-border` → color-border;
`--vd-item-unread` → color-action.

## Adapter notes

Angular: `VD_ITEM_LIST` from `@vadem/ui/item-list`: `ul[vdItemList]`, `ol[vdItemList]`, `li[vdItem]`,
`vdItemMedia`, `vdItemTitle`, `vdItemDescription`, `vdItemEnd`, `a[vdItemLink]`, `button[vdItemLink]`.
