import {
  afterRenderEffect,
  afterNextRender,
  signal,
  forwardRef,
  effect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  OnInit,
  ViewEncapsulation,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { TreeControl } from './tree-control';
import { treeChecks } from './core/checks';
import { DOCUMENT } from '@angular/common';
import { vdUniqueId } from '@vadem/ui/field';
import { VdIcon } from '@vadem/ui/icon';
import { VdTypeahead } from '@vadem/ui/keyboard';
import { vdTreeAction, vdTreeFocusKey, vdTreeVisible, type VdTreeNode } from './core/tree';
import { vdTexts } from '@vadem/ui/locale';

@Directive({
  selector: 'ul[vdTree]',
  exportAs: 'vdTree',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => VdTree), multi: true }],
  host: {
    class: 'vd-tree',
    role: 'tree',
    '[attr.aria-label]': 'fieldLabel() || t().label',
    '[attr.aria-multiselectable]': 'control.checkable() || null',
    '[attr.aria-invalid]': 'showInvalid() || null',
    '[attr.data-invalid]': 'showInvalid() ? "" : null',
    '[attr.aria-required]': 'isRequired() || null',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.tabindex]': 'isDisabled() && items().length ? 0 : null',
    '(keydown)': 'onKeydown($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class VdTree<T extends ReadonlySet<string> = never> extends TreeControl<T> {
  readonly control: Pick<TreeControl, 'checkable' | 'single' | 'checked' | 'commit'> =
    this.owner ?? this;
  readonly checks = computed(() => treeChecks(this.nodes(), this.control.checked()));
  private readonly revealed = signal<ReadonlySet<string>>(new Set());
  private readonly selection = computed(() =>
    this.control.checkable()
      ? (this.items()
          .find((item) => this.checks().normalized.has(item.value()))
          ?.value() ?? null)
      : this.control.single(),
  );

  revealSelection(): void {
    const ancestors = new Set<string>();
    let parent = this.items().find((item) => item.value() === this.selection())?.parent;
    while (parent) {
      if (!parent.expanded()) ancestors.add(parent.value());
      parent = parent.parent;
    }
    this.revealed.set(ancestors);
    const target = vdTreeFocusKey(this.nodes(), null, this.selection());
    this.focused.set(target);
    if (target) {
      afterNextRender(
        () => {
          if (this.revealed() === ancestors) this.focus(target);
        },
        { injector: this.injector },
      );
    }
  }

  resetReveal(): void {
    this.revealed.set(new Set());
  }

  isRevealed(key: string): boolean {
    return this.revealed().has(key);
  }

  readonly label = input<string>();
  /** Text inputs resolved against the active VD_LOCALE. */
  protected readonly t = vdTexts('tree', { label: this.label });
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);

  private readonly descendants = contentChildren(VdTreeItem, { descendants: true });
  private readonly initialized = new Set<VdTreeItem>();
  private readonly registrations = signal(0);
  /**
   * Nested loops create items before their inputs are set, one view at a time. Collecting them in an
   * effect counts only initialized items and does it once per pass instead of once per view.
   */
  readonly items = signal<readonly VdTreeItem[]>([]);
  private readonly byKey = computed(
    () => new Map(this.items().map((item) => [item.value(), item])),
  );
  private readonly children = computed(() => {
    const children = new Map<VdTreeItem | null, VdTreeItem[]>();
    for (const item of this.items()) {
      const group = children.get(item.parent);
      if (group) group.push(item);
      else children.set(item.parent, [item]);
    }
    return children;
  });
  readonly nodes = computed(() =>
    this.items().map((item) => ({
      key: item.value(),
      parent: item.parent?.value() ?? null,
      expanded: item.open(),
      disabled: item.disabled(),
    })),
  );
  readonly visible = computed(() => vdTreeVisible(this.nodes()));
  readonly focused = linkedSignal<{ nodes: VdTreeNode[]; selected: string | null }, string | null>({
    source: () => ({ nodes: this.nodes(), selected: this.selection() }),
    computation: (source, previous) =>
      vdTreeFocusKey(
        source.nodes,
        this.lastFocused ? (previous?.value ?? null) : null,
        source.selected,
      ),
  });
  private readonly typeahead = new VdTypeahead();
  private lastFocused: VdTreeItem | null = null;

  constructor() {
    super();
    effect(() => {
      this.registrations();
      this.items.set(this.descendants().filter((item) => this.initialized.has(item)));
    });
    // Host bindings would also clear an id or description bound by a tree outside a field.
    if (this.controlId) this.element.id = this.controlId;
    if (this.field) {
      effect(() => {
        const ids = this.field!.describedBy();
        if (ids) this.element.setAttribute('aria-describedby', ids);
        else this.element.removeAttribute('aria-describedby');
      });
    }
    afterRenderEffect(() => {
      const keys = this.visible().map((item) => item.key);
      const target = this.focused();
      const active = this.document.activeElement;
      if (
        this.lastFocused &&
        !keys.includes(this.lastFocused.value()) &&
        (active === this.document.body || (active && this.element.contains(active)))
      ) {
        if (target) this.focus(target);
      }
    });
  }

  childrenOf(parent: VdTreeItem | null): readonly VdTreeItem[] {
    return this.children().get(parent) ?? [];
  }

  register(item: VdTreeItem): () => void {
    this.initialized.add(item);
    this.registrations.update((count) => count + 1);
    return () => this.initialized.delete(item);
  }

  focus(key: string): void {
    const item = this.byKey().get(key);
    if (!item || this.isDisabled() || !this.visible().some((node) => node.key === key)) return;
    this.focused.set(key);
    item.element.focus();
    if (this.document.activeElement !== item.element) {
      // Expanded descendants may still be hidden until this render completes.
      afterNextRender(
        () => {
          if (
            !this.isDisabled() &&
            !!this.document.activeElement &&
            this.element.contains(this.document.activeElement) &&
            this.focused() === key &&
            this.visible().some((node) => node.key === key)
          )
            item.element.focus();
        },
        { injector: this.injector },
      );
    }
  }

  remember(item: VdTreeItem): void {
    this.lastFocused = item;
    this.focused.set(item.value());
  }

  select(item: VdTreeItem): void {
    if (this.isDisabled() || item.disabled()) return;
    this.control.commit(
      this.control.checkable() ? this.checks().toggle(item.value()) : item.value(),
    );
  }

  toggle(item: VdTreeItem): void {
    if (this.isDisabled() || item.disabled() || !item.branch() || item.loading()) return;
    if (this.isRevealed(item.value())) {
      const next = new Set(this.revealed());
      next.delete(item.value());
      this.revealed.set(next);
    } else item.expanded.update((open) => !open);
  }

  protected onFocusOut(event: FocusEvent): void {
    if (event.relatedTarget && this.element.contains(event.relatedTarget as Node)) return;
    this.markTouched();
    if (event.relatedTarget) {
      this.lastFocused = null;
      this.typeahead.reset();
      this.focused.set(vdTreeFocusKey(this.nodes(), null, this.selection()));
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey || this.isDisabled())
      return;
    const item = this.items().find((item) => item.element === event.target);
    if (!item) return;
    const rtl = this.document.defaultView?.getComputedStyle(this.element).direction === 'rtl';
    if (event.key === '*') {
      event.preventDefault();
      this.items()
        .filter(
          (peer) =>
            peer.parent === item.parent &&
            peer.branch() &&
            !peer.disabled() &&
            !peer.loading() &&
            !peer.open(),
        )
        .forEach((peer) => peer.expanded.set(true));
      return;
    }
    const action = vdTreeAction(
      event.key,
      item.value(),
      this.nodes(),
      rtl,
      item.lazy(),
      item.loading(),
    );
    if (action) {
      event.preventDefault();
      this.typeahead.reset();
      if (action.type === 'focus') this.focus(action.key);
      else if (action.type === 'select') this.select(item);
      else this.toggle(item);
    } else if (['ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
    } else if (VdTypeahead.accepts(event)) {
      event.preventDefault();
      const visible = this.visible();
      const index = this.typeahead.match(
        event.key,
        visible.map((node) => this.byKey().get(node.key)!.label()),
        visible.map(() => false),
        visible.findIndex((node) => node.key === item.value()),
      );
      if (index !== null) this.focus(visible[index].key);
    }
  }
}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'li[vdTreeItem]',
  exportAs: 'vdTreeItem',
  imports: [VdIcon],
  template: `
    <span class="vd-tree-item__row">
      <span class="vd-tree-item__toggle" aria-hidden="true">
        @if (loading()) {
          <vd-icon name="loader" />
        } @else if (branch()) {
          <vd-icon [name]="open() ? 'chevron-down' : 'chevron-right'" />
        }
      </span>
      @if (tree.control.checkable()) {
        <span class="vd-checkbox" [attr.data-check]="checked()" aria-hidden="true"></span>
      }
      <span class="vd-tree-item__label" [id]="labelId">{{ label() }}</span>
      @if (!tree.control.checkable()) {
        <span class="vd-tree-item__check" aria-hidden="true">
          @if (selected()) {
            <vd-icon name="check" />
          }
        </span>
      }
    </span>
    <ng-content />
  `,
  host: {
    class: 'vd-tree-item',
    role: 'treeitem',
    '[attr.aria-labelledby]': 'labelId',
    '[attr.aria-expanded]': 'branch() ? open() : null',
    '[attr.aria-selected]': 'tree.control.checkable() || isDisabled() ? null : selected()',
    '[attr.aria-checked]': 'checked()',
    '[attr.aria-busy]': 'loading() || null',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '[attr.aria-level]': 'level()',
    '[attr.aria-posinset]': 'position()',
    '[attr.aria-setsize]': 'siblings().length',
    '[attr.tabindex]': '!tree.isDisabled() && tree.focused() === value() ? 0 : -1',
    '[attr.data-expanded]': 'branch() ? open() : null',
    '[attr.data-selected]': 'selected() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '(focus)': 'tree.remember(this)',
    '(click)': 'onClick($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class VdTreeItem implements OnInit {
  readonly value = input.required<string>();
  readonly label = input.required<string>();
  readonly expanded = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly tree = inject(VdTree);
  readonly parent = inject(VdTreeItem, { optional: true, skipSelf: true });
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly lazy = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly open = computed(() => this.expanded() || this.tree.isRevealed(this.value()));
  protected readonly checked = computed(() =>
    this.tree.control.checkable() ? this.tree.checks().state(this.value()) : null,
  );
  readonly branch = computed(
    () => this.lazy() || this.loading() || this.tree.childrenOf(this).length > 0,
  );
  protected readonly labelId = vdUniqueId('vd-tree-label');
  protected readonly selected = computed(
    () => !this.tree.control.checkable() && this.tree.control.single() === this.value(),
  );
  protected readonly isDisabled = computed(() => this.tree.isDisabled() || this.disabled());
  protected readonly siblings = computed(() => this.tree.childrenOf(this.parent));
  protected readonly position = computed(() => this.siblings().indexOf(this) + 1);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.destroyRef.onDestroy(this.tree.register(this));
  }

  readonly level = computed((): number => (this.parent?.level() ?? 0) + 1);

  protected onClick(event: MouseEvent): void {
    const target = event.target as Element;
    if (target.closest('.vd-tree-item') !== this.element) return;
    event.stopPropagation();
    this.tree.focus(this.value());
    if (target.closest('.vd-tree-item__toggle') && this.branch()) this.tree.toggle(this);
    else this.tree.select(this);
  }
}

@Directive({
  selector: 'ul[vdTreeGroup]',
  host: { class: 'vd-tree__group', role: 'group', '[hidden]': '!parent.open()' },
})
export class VdTreeGroup {
  protected readonly parent = inject(VdTreeItem);
}
export const VD_TREE = [VdTree, VdTreeItem, VdTreeGroup] as const;
