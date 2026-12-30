# Tree view

Status: experimental · Pattern: [WAI-ARIA tree view](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/)

## Anatomy and content

A native `ul[vdTree]` contains `li[vdTreeItem]`. Every item renders a row with a
chevron, visible text label and persistent selected check. Its projected `ul[vdTreeGroup]`
contains child items and is hidden while its parent is collapsed. Groups must be direct
content of their parent item; item labels are plain text, with no nested interactive controls.
Keys are unique, non-empty and stable within a tree. Consumers own navigation and content.
Mounted groups stay in the hierarchy when collapsed. Consumers can load branches on demand.

## Props

| Target | Name     | Type           | Default  | Meaning                                                       |
| ------ | -------- | -------------- | -------- | ------------------------------------------------------------- |
| Tree   | value    | string or null | null     | Single selected key, two-way                                  |
| Tree   | label    | string         | Tree     | Accessible name; localize or provide aria-labelledby          |
| Tree   | disabled | boolean        | false    | Disables all actions; container remains discoverable with Tab |
| Item   | value    | string         | required | Unique item key                                               |
| Item   | label    | string         | required | Visible and accessible name, also used by typeahead           |
| Item   | expanded | boolean        | false    | Two-way expansion, meaningful only with children              |
| Item   | disabled | boolean        | false    | Focusable for discovery, cannot select or expand              |

## Events and states

`valueChange` reports selection; `expandedChange` reports expansion. Selection and focus
are independent. Hidden selection is preserved on collapse; focus returns to the visible
ancestor. Programmatic expansion/removal reconciles focus without moving focus from outside
the tree. Disabled nodes remain in the hierarchy and keyboard order, with aria-disabled.
Empty tree has no keyboard stop; consumers provide adjacent empty-state copy.

Tree: `data-disabled`, `aria-disabled`. Item: `data-selected`, `data-disabled`,
`data-expanded` (parents only), `aria-selected` (selectable nodes), `aria-disabled`.
Leaf nodes never receive aria-expanded. Selection has both a check and surface treatment.

## Keyboard

| Key                  | Action                                                              |
| -------------------- | ------------------------------------------------------------------- |
| Tab / Shift+Tab      | Enter at visible selection or first item; exit the tree in one step |
| Up / Down            | Previous / next visible node, no wrapping                           |
| Home / End           | First / last visible node                                           |
| Right (Left in RTL)  | Expand closed parent, otherwise focus first child                   |
| Left (Right in RTL)  | Collapse open parent, otherwise focus parent                        |
| Enter / Space        | Select focused enabled node, without toggling expansion             |
| Printable characters | Existing localized typeahead over visible nodes                     |
| *                    | Expand enabled sibling parents                                      |

IME composition and Ctrl/Meta/Alt-modified keys are not intercepted. Clicking a row
focuses and selects it; clicking its chevron focuses and toggles without selecting.

## ARIA and focus

Roles: tree, treeitem, group. Item name refers only to its own visible label via
aria-labelledby, excluding descendants. Explicit aria-level, aria-posinset and aria-setsize
reflect the actual sibling hierarchy including disabled nodes. Exactly one visible item has
roving tabindex=0; other items have -1. Disabled tree has only a container keyboard stop.
No aria-activedescendant, live-region announcements or automatic routing.

## Component tokens

`--vd-tree-gap`: space-1; `--vd-tree-indent`: space-4; `--vd-tree-padding`: space-2;
`--vd-tree-radius`: radius-sm; `--vd-tree-height`: control-height-md;
`--vd-tree-bg-hover`: color-fill-hover; `--vd-tree-bg-selected`: color-fill;
`--vd-tree-fg`: color-text; `--vd-tree-muted`: color-text-muted;
`--vd-tree-ring`: color-focus. Nested groups use logical indentation capped at 10% of their available width; long labels wrap.
Focus and selection remain visible in forced colors. Color transitions use shared reduced-motion tokens.

## Adapter notes

Angular exports VdTree, VdTreeItem, VdTreeGroup and VD_TREE from @vadem/ui/tree.
Standalone attribute directives/components preserve native list structure. Signals expose
value/expanded models; pure TS handles visibility and tree keyboard actions, with existing
@vadem/ui/keyboard typeahead. Document access is injected; browser-only focus reconciliation
runs after render. No SSR/hydration execution is claimed without dedicated verification.

### Angular example

```html
<ul vdTree label="Project files" [(value)]="selected">
  <li vdTreeItem value="docs" label="Documentation" [(expanded)]="docsOpen">
    <ul vdTreeGroup>
      <li vdTreeItem value="guide" label="User guide"></li>
    </ul>
  </li>
</ul>
```

Import `VD_TREE` in the consumer's standalone imports. `selected` starts at null or an
existing key; `docsOpen` is a boolean. Use explicit boolean bindings for expanded, such
as `[expanded]="true"`, and replace/update lists through normal consumer rendering.

Items may come from nested loops. The tree collects them once per change detection pass, so
their number, position and level are correct after that pass, and a tree with 5,000 items
is created in under a second. For larger data load branches on demand (`lazy`).

## Checking and loading

Tree `checkable` (false) replaces single selection with `checked`, a two-way
`ReadonlySet<string>` (empty by default). Row clicks, Enter and Space toggle checks,
leaving `value` alone. The tree has aria-multiselectable=true. Each treeitem
uses aria-checked (true, false or mixed) instead of aria-selected. The checkbox
is decorative. The chevron still controls expansion independently.

Only leaf keys are stored. All enabled descendant leaves checked means checked,
some means mixed. A branch with no enabled leaves is unchecked and inert for checking.
Toggle selects all enabled leaves unless all are checked, then clears them.
Disabled leaf keys and unknown keys survive. An unloaded item is itself a leaf.
Once children arrive, a checked parent key stands for its enabled leaves. Rendering
never writes the model. The next user toggle emits the normalized set via
`checkedChange`, replacing loaded parent keys with leaves.

Item `lazy` (false) gives an unloaded branch a chevron and aria-expanded.
`loading` (false) shows a spinner and aria-busy and suppresses repeated expansion
and navigation into the branch. Children arriving leave focus on the parent.
Clear lazy after success, including an empty response. On failure collapse,
keep lazy for retry, and show an application message.

### Angular forms and lazy example

Bind ngModel, reactive forms or Signal Forms via the value accessor. Use a key
or null for single selection and a set for checking. A null reset clears selection.
vd-field supplies the label and hint/error description. Disabled, required,
invalid and touched follow Select. Leaving the entire tree marks it touched.
Use a size validator for Signal Forms if an empty set must be rejected.

```html
<li
  vdTreeItem
  value="docs"
  label="Documents"
  [(expanded)]="open"
  [lazy]="!loaded()"
  [loading]="busy()"
  (expandedChange)="load($event)"
>
  @if (files().length) {
  <ul vdTreeGroup>
    @for (file of files(); track file.id) {
    <li vdTreeItem [value]="file.id" [label]="file.name"></li>
    }
  </ul>
  }
</li>
```

Render `message()` beside the tree in a status region.

```ts
async load(expanded: boolean) {
  if (!expanded || this.loaded() || this.busy()) return;
  this.busy.set(true);
  this.message.set('');
  try {
    this.files.set(await this.library.documents());
    this.loaded.set(true);
  } catch {
    this.open.set(false);
    this.message.set('Could not load documents. Expand to retry.');
  } finally {
    this.busy.set(false);
  }
}
```
