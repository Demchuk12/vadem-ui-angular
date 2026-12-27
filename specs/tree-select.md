# Tree select

Status: experimental · Pattern: button opening a [tree](tree.md)

## Anatomy and ARIA

A native button with aria-haspopup="tree", aria-expanded and aria-controls
opens a nonmodal popover containing one projected tree. Real focus moves to
the treeitem, preserving the Tree keyboard model and exposing level, position
and checked state directly to screen readers. A combobox keeping focus on
the trigger would require a second navigation model with aria-activedescendant.
Name the trigger via Field, aria-label or aria-labelledby. Name the tree with label.

## Props and events

Bind the selection on the outer control. `value` (string or null, default null)
and `checked` (readonly set of keys, default empty) are two-way via valueChange
and checkedChange. `checkable` (false) switches to Tree's leaf checking rules.
`placeholder` defaults to empty, `clearable` to false. Clear resets the active
model. `displayWith(key)` supplies missing labels, falling back to the key.
Multiple labels appear comma-separated or as a localized count when too wide.
`size` is sm, md (default) or lg. Disabled, invalid, required and touched follow
Select. There is no search.

## Keyboard and states

Click, Space, Enter or either vertical arrow opens at the first rendered
selection or first node. Only rendered ancestors open automatically. This
temporary expansion ends on close and never writes an expanded model.
Explicit user expansion still belongs to the consumer. Tree handles navigation,
typeahead and checking. Single activation and Escape close and return focus.
Checking stays open. Tab out or outside click dismisses without committing
another choice. Disabled controls cannot open.

## Component tokens

Uses Select trigger tokens, Popover surface tokens and Tree row tokens.
The optional locale section treeSelect supplies countText and clearLabel.

## Adapter notes

Import VdTreeSelect from @vadem/ui/tree-select and VD_TREE from @vadem/ui/tree.
The outer accessor supports ngModel, reactive forms and Signal Forms with
the same values as Tree. Only the outer control registers with vd-field.

```html
<vd-field label="Destination">
  <vd-tree-select [(value)]="destination" placeholder="Choose a folder" clearable>
    <ul vdTree label="Folders">
      <li vdTreeItem value="home" label="Home"></li>
    </ul>
  </vd-tree-select>
</vd-field>
```
