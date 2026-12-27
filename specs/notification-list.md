# Notification list

Status: experimental · Pattern: native list with independent actions

## Props and events

`items` is a readonly array of records with unique string id, title, optional text, date
(Date or ISO timestamp with zone), read (defaults to false) and href. The application owns
ordering and state. Activation emits `opened` with the original record and preserves link
navigation. The separate action emits `readChange` with { id, read } for the requested state.
The header emits `readAll` without a payload while there are unread items. `loading` replaces
the rows with localized progress text. An empty result has its own message.

## Keyboard and ARIA

Tab visits the header action, scrollable list and native links and buttons. Use arrow keys
on the list to scroll. Enter activates links, Enter or Space activates buttons. Rows retain
focus by id. If the focused header action disappears, focus moves to the heading.
Only the unread count has a polite status. Item list supplies the named unread marker.
The optional notificationList locale section falls back to English.

## Component tokens

`--vd-notification-list-gap`, `--vd-notification-list-height` and inherited Item list tokens.

## Adapter notes

Compose VdNotificationList with Button, Badge and Popover. A projected ng-template named
#vdNotificationIcon receives the item as its implicit context in the Item list media slot.
Relative time uses a snapshot when items change. Replace the array to refresh it.

```html
<button vdButton [vdPopoverTrigger]="panel" [attr.aria-label]="'Notifications, ' + unread()">
  <vd-icon name="bell" /><span vdBadge slot="end">{{ unread() }}</span>
</button>
<div vdPopover #panel="vdPopover" aria-label="Notifications">
  <vd-notification-list
    [items]="items()"
    (opened)="open($event)"
    (readChange)="setRead($event)"
    (readAll)="markAll()"
  >
    <ng-template #vdNotificationIcon let-item><vd-icon name="mail" /></ng-template>
  </vd-notification-list>
</div>
```
