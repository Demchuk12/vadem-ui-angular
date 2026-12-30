import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  linkedSignal,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { vdUniqueId } from '@vadem/ui/field';
import { VdIcon } from '@vadem/ui/icon';
import { vdMatchesQuery } from '@vadem/ui/keyboard';
import { vdTexts } from '@vadem/ui/locale';
import { vdToggleSelection, vdUniqueSelection } from './core/multi-selection';
import { VdListboxBase } from './listbox-base';
import { VdItemWindow } from './item-window';
import { VD_LISTBOX } from './listbox-host';
import type { OptionRow } from './core/items';
import { remoteSearch } from './remote-search';

/** Searchable multiple selection. Spec: specs/multi-select.md. */
@Component({
  selector: 'vd-multi-select',
  imports: [VdIcon, VdItemWindow],
  template: `
    <div #field class="vd-multi-select__field" (pointerdown)="onFieldPointerDown($event)">
      @if (items() && selection().length > 200) {
        <span aria-hidden="true">{{ multiTexts().selectionLabel(selection().length) }}</span>
      } @else {
        @for (item of selectedItems(); track item.value) {
          <span class="vd-multi-select__chip">
            <span class="vd-multi-select__label" [title]="item.label">{{ item.label }}</span>
            <button
              type="button"
              class="vd-multi-select__remove"
              [disabled]="isDisabled() || item.disabled"
              [attr.aria-label]="multiTexts().removeLabel(item.label)"
              (click)="remove(item.value)"
            >
              <vd-icon name="x" />
            </button>
          </span>
        }
      }
      <input
        #input
        class="vd-multi-select__input"
        role="combobox"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        autocomplete="off"
        [id]="controlId"
        [value]="query()"
        [placeholder]="placeholder()"
        [disabled]="isDisabled()"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="listboxId"
        [attr.aria-activedescendant]="activeDescendant()"
        [attr.aria-invalid]="showInvalid() || null"
        [attr.aria-required]="isRequired() || null"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabelledby() ?? null"
        (click)="openList()"
        (input)="onInput($event)"
        (keydown)="onKeydown($event)"
        (compositionstart)="composing.set(true)"
        (compositionend)="onInput($event)"
      />
      <vd-icon name="chevron-down" class="vd-select__chevron" />
    </div>
    <span class="vd-visually-hidden" [id]="summaryId" role="status" aria-atomic="true">
      {{ summary() }}
    </span>
    <div
      #list
      [class.vd-listbox--items]="items() !== undefined"
      class="vd-listbox vd-multi-select__list"
      popover="auto"
      role="listbox"
      aria-multiselectable="true"
      [id]="listboxId"
      tabindex="-1"
      [attr.aria-busy]="(remote() && busy()) || null"
      (mousedown)="$event.preventDefault()"
    >
      @if (showAll()) {
        <button
          type="button"
          role="option"
          tabindex="-1"
          class="vd-option"
          [id]="allRow.id"
          [attr.aria-selected]="allSelected()"
          [attr.aria-disabled]="allRow.disabled() || null"
          [attr.data-active]="activeId() === allRow.id ? '' : null"
          (pointermove)="!allRow.disabled() && activeId.set(allRow.id)"
          (click)="toggleAll()"
        >
          <span class="vd-option__label">{{ multiTexts().selectAllText }}</span>
          <vd-icon name="check" class="vd-option__check" />
        </button>
      }
      <ng-content />
      @if (items() && open()) {
        <vd-item-window [rows]="visibleOptions()" [active]="activeId()" />
      }
      @if (message(); as text) {
        <p
          class="vd-listbox__empty"
          [attr.aria-hidden]="remote() || null"
          [attr.data-state]="remote() ? (busy() ? 'loading' : errorText() ? 'error' : null) : null"
        >
          @if (remote() && busy()) {
            <vd-icon name="loader" />
          }
          {{ text }}
        </p>
      }
      @if (createText(); as text) {
        <button
          type="button"
          role="option"
          tabindex="-1"
          class="vd-option"
          [id]="createRow.id"
          aria-selected="false"
          [attr.data-active]="activeId() === createRow.id ? '' : null"
          (pointermove)="activeId.set(createRow.id)"
          (click)="requestCreate()"
        >
          <span class="vd-option__label">{{ multiTexts().createLabel(text) }}</span>
        </button>
      }
    </div>
    @if (remote()) {
      <p class="vd-visually-hidden" role="status" aria-atomic="true">{{ message() }}</p>
    }
  `,
  host: {
    class: 'vd-multi-select',
    '[attr.data-size]': 'size()',
    '[attr.data-open]': 'open() ? "" : null',
    '[attr.data-invalid]': 'showInvalid() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '(focusout)': 'onFocusOut($event)',
  },
  providers: [
    { provide: VD_LISTBOX, useExisting: forwardRef(() => VdMultiSelect) },
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => VdMultiSelect), multi: true },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class VdMultiSelect<T = string> extends VdListboxBase<T, T[]> {
  readonly value = model<T[]>([]);
  readonly remote = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly loadingText = input<string>();
  readonly errorText = input<string>();
  readonly queryChange = output<string>();
  readonly labelFor = input<(value: T) => string>();
  readonly selectAll = input(false, { transform: booleanAttribute });
  readonly maxSelected = input<number>();
  readonly creatable = input(false, { transform: booleanAttribute });
  readonly create = output<string>();
  readonly selectAllText = input<string>();
  readonly createLabel = input<(text: string) => string>();
  readonly limitLabel = input<(count: number) => string>();
  readonly removeLabel = input<(label: string) => string>();
  readonly selectionLabel = input<(count: number) => string>();
  /** Text inputs resolved against the active VD_LOCALE. */
  protected readonly multiTexts = vdTexts('multiSelect', {
    selectAllText: this.selectAllText,
    createLabel: this.createLabel,
    limitLabel: this.limitLabel,
    removeLabel: this.removeLabel,
    selectionLabel: this.selectionLabel,
  });

  private readonly fieldRef = viewChild.required<ElementRef<HTMLElement>>('field');
  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  protected readonly query = signal('');
  protected readonly summaryId = vdUniqueId('vd-selection');
  protected readonly descriptionIds = computed(() =>
    [this.describedBy(), this.summaryId].filter(Boolean).join(' '),
  );
  private readonly requests = remoteSearch(
    (query) => this.queryChange.emit(query),
    () => this.remote() && !this.isDisabled() && !!this.listEl()?.matches(':popover-open'),
  );
  private readonly texts = vdTexts('select', { loadingText: this.loadingText });
  protected readonly busy = computed(
    () => this.loading() || (this.requests.pending() && !this.visibleOptions().length),
  );
  protected readonly message = computed(() => {
    if (this.remote()) {
      if (!this.open()) return '';
      if (this.busy()) return this.texts().loadingText;
      if (this.errorText()) return this.errorText();
    }
    return this.visibleOptions().length ? '' : this.t().emptyText;
  });

  private readonly comparator = computed(() => (this.defaultComparison() ? undefined : this.equal));
  protected readonly selection = computed(() => vdUniqueSelection(this.value(), this.comparator()));
  private readonly selectedValues = computed(() => new Set(this.selection()));
  private readonly selectedRows = computed(
    () =>
      new Set(
        this.ordered().filter((row) =>
          this.selection().some((value) => this.equal(value, row.value())),
        ),
      ),
  );
  private readonly remembered = linkedSignal<T[], { value: T; label: string }[]>({
    source: this.selection,
    computation: (values, previous) =>
      previous?.value.filter((entry) =>
        this.defaultComparison()
          ? this.selectedValues().has(entry.value)
          : values.some((value) => this.equal(value, entry.value)),
      ) ?? [],
  });
  protected readonly selectedItems = computed(() => {
    const remembered = this.remembered();
    const options = new Map<T, OptionRow<T>>();
    const labels = new Map<T, string>();
    if (this.defaultComparison()) {
      for (const row of this.ordered())
        if (!options.has(row.value())) options.set(row.value(), row);
      for (const entry of remembered)
        if (!labels.has(entry.value)) labels.set(entry.value, entry.label);
    }
    return this.selection().map((value) => {
      const option = this.defaultComparison()
        ? options.get(value)
        : this.ordered().find((item) => this.equal(item.value(), value));
      const label =
        (option?.textLabel() ||
          (this.defaultComparison()
            ? labels.get(value)
            : remembered.find((item) => this.equal(item.value, value))?.label)) ??
        this.labelFor()?.(value) ??
        (typeof value === 'string' || typeof value === 'number' ? String(value) : '');
      return { value, label, disabled: option?.disabled() ?? false };
    });
  });
  protected readonly summary = computed(() => {
    const texts = this.multiTexts();
    const selection = texts.selectionLabel(this.selection().length);
    const limit = this.maxSelected();
    return limit !== undefined && this.atLimit()
      ? `${selection}. ${texts.limitLabel(limit)}`
      : selection;
  });
  private readonly atLimit = computed(
    () => this.selection().length >= (this.maxSelected() ?? Infinity),
  );
  protected readonly showAll = computed(() => this.selectAll() && this.visibleOptions().length > 0);
  private readonly eligible = computed(() => this.visibleOptions().filter((o) => !o.disabled()));
  protected readonly allSelected = computed(
    () => this.eligible().length > 0 && this.eligible().every((o) => this.isSelected(o)),
  );
  protected readonly allRow = {
    id: `${this.listboxId}-all`,
    disabled: computed(() => !this.eligible().length || (this.atLimit() && !this.allSelected())),
  };
  protected readonly composing = signal(false);
  protected readonly createText = computed(() => {
    if (!this.creatable() || this.atLimit() || this.busy() || this.composing()) return '';
    const text = this.query().trim();
    const query = text.toLowerCase();
    if (!query || this.ordered().some((o) => o.textLabel().trim().toLowerCase() === query))
      return '';
    return text;
  });
  protected readonly createRow = { id: `${this.listboxId}-create`, disabled: () => false };

  protected override navigationRows() {
    return [
      ...(this.showAll() ? [this.allRow] : []),
      ...this.visibleOptions(),
      ...(this.createText() ? [this.createRow] : []),
    ];
  }

  protected listEl(): HTMLElement | undefined {
    return this.list()?.nativeElement;
  }

  protected anchorEl(): HTMLElement | undefined {
    return this.fieldRef()?.nativeElement;
  }

  focus(): void {
    this.inputRef().nativeElement.focus();
  }

  isSelected(option: OptionRow<T>): boolean {
    return this.defaultComparison()
      ? this.selectedValues().has(option.value())
      : this.selectedRows().has(option);
  }

  override optionDisabled(option: OptionRow<T>): boolean {
    return option.disabled() || (this.atLimit() && !this.isSelected(option));
  }

  override isVisible(option: OptionRow<T>): boolean {
    return this.remote() || vdMatchesQuery(option.textLabel(), this.query());
  }

  choose(option: OptionRow<T>): void {
    if (this.isDisabled() || this.optionDisabled(option)) return;
    const adding = !this.isSelected(option);
    this.setValue(vdToggleSelection(this.selection(), option.value(), this.comparator()));
    if (adding) this.remember([option]);
    this.focus();
  }

  private remember(options: OptionRow<T>[]): void {
    this.remembered.update((labels) => [
      ...options
        .map((option) => ({ value: option.value(), label: option.textLabel() }))
        .filter((entry) => entry.label),
      ...labels,
    ]);
  }

  protected toggleAll(): void {
    if (this.isDisabled() || !this.showAll() || this.allRow.disabled()) return;
    const options = this.eligible();
    if (this.allSelected()) {
      const removed = new Set(options.map((row) => row.value()));
      this.setValue(
        this.selection().filter((value) =>
          this.defaultComparison()
            ? !removed.has(value)
            : !options.some((o) => this.equal(o.value(), value)),
        ),
      );
    } else {
      const next = [...this.selection()];
      const added: OptionRow<T>[] = [];
      const seen = new Set(next);
      for (const option of options) {
        if (next.length >= (this.maxSelected() ?? Infinity)) break;
        if (
          this.defaultComparison()
            ? seen.has(option.value())
            : next.some((value) => this.equal(value, option.value()))
        )
          continue;
        seen.add(option.value());
        next.push(option.value());
        added.push(option);
      }
      this.setValue(next);
      this.remember(added);
    }
    this.focus();
  }

  protected requestCreate(): void {
    const text = this.createText();
    if (!text || this.isDisabled()) return;
    this.query.set('');
    if (this.remote()) this.requests.search('');
    this.create.emit(text);
    this.focus();
  }

  writeValue(value: T[] | null): void {
    this.value.set(vdUniqueSelection(value, this.comparator()));
  }

  protected remove(value: T): void {
    const item = this.selectedItems().find((item) => this.equal(item.value, value));
    if (this.isDisabled() || !item || item.disabled) return;
    this.setValue(this.selection().filter((item) => !this.equal(item, value)));
    this.focus();
  }

  protected override openList(start: 'selected' | 'first' | 'last' = 'selected'): void {
    const opening = !this.open();
    super.openList(start);
    if (opening && this.remote() && this.open() && !this.query()) this.requests.open();
  }

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.composing.set(!!(event as InputEvent).isComposing);
    if (this.composing()) return;
    this.openList('first');
    if (this.remote() && this.open()) this.requests.search(this.query());
    this.activate('first');
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this.hostEl.contains(next)) return;
    this.markTouched();
    this.closeList();
  }

  protected onFieldPointerDown(event: PointerEvent): void {
    const target = event.target as HTMLElement;
    if (this.isDisabled() || target.closest('button') || target === this.inputRef().nativeElement)
      return;
    event.preventDefault();
    this.focus();
    this.openList();
  }

  protected override onClosed(): void {
    this.requests.close();
    this.composing.set(false);
    this.query.set('');
    if (!this.hostEl.contains(this.hostEl.ownerDocument.activeElement)) this.markTouched();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.isComposing || this.composing() || this.isDisabled()) return;
    const { key, altKey } = event;
    if (key === 'Backspace' && this.query() === '') {
      const last = this.selectedItems().at(-1);
      if (last && !last.disabled) {
        event.preventDefault();
        this.remove(last.value);
      }
    } else if (!this.open()) {
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        event.preventDefault();
        this.openList(key === 'ArrowUp' ? 'last' : 'selected');
      }
    } else if (key === 'Escape' || (altKey && key === 'ArrowUp')) {
      event.preventDefault();
      event.stopPropagation();
      this.closeList();
    } else if (key === 'Enter') {
      event.preventDefault();
      const active = this.activeOption();
      if (active) this.choose(active);
      else if (this.activeId() === this.allRow.id) this.toggleAll();
      else if (this.activeId() === this.createRow.id) this.requestCreate();
    } else if (key === 'Tab') {
      this.closeList();
    } else if (key !== 'Home' && key !== 'End') {
      this.navigate(event);
    }
  }
}
