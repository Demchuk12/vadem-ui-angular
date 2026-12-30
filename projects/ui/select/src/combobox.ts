import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { VdIcon } from '@vadem/ui/icon';
import { vdMatchesQuery } from '@vadem/ui/keyboard';
import { vdTexts } from '@vadem/ui/locale';
import { VdListboxBase } from './listbox-base';
import { VdItemWindow } from './item-window';
import { VD_LISTBOX } from './listbox-host';
import type { OptionRow } from './core/items';
import { remoteSearch } from './remote-search';

/**
 * Editable combobox with list autocomplete (APG): type to filter, pick with arrows + Enter or
 * click. User choices come from the options; free text reverts on blur. Spec: specs/select.md
 */
@Component({
  selector: 'vd-combobox',
  imports: [VdIcon, VdItemWindow],
  template: `
    <!-- Pointer convenience only: the input inside handles every key. -->
    <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -->
    <div
      #field
      class="vd-combobox__field"
      (pointerdown)="onFieldPointerDown($event)"
      (click)="onFieldClick($event)"
    >
      <vd-icon name="search" class="vd-combobox__icon" />
      <input
        #input
        class="vd-combobox__input"
        role="combobox"
        aria-autocomplete="list"
        autocomplete="off"
        [id]="controlId"
        [value]="inputText()"
        [placeholder]="placeholder()"
        [disabled]="isDisabled()"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="listboxId"
        [attr.aria-activedescendant]="activeDescendant()"
        [attr.aria-invalid]="showInvalid() || null"
        [attr.aria-required]="isRequired() || null"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabelledby() ?? null"
        (input)="onInput($event)"
        (compositionend)="onInput($event)"
        (keydown)="onKeydown($event)"
        (blur)="onBlur()"
      />
      <vd-icon name="chevron-down" class="vd-select__chevron" />
    </div>
    <div
      #list
      [class.vd-listbox--items]="items() !== undefined"
      class="vd-listbox"
      popover="auto"
      role="listbox"
      [id]="listboxId"
      tabindex="-1"
      [attr.aria-busy]="(remote() && busy()) || null"
      (mousedown)="$event.preventDefault()"
    >
      <ng-content />
      @if (items() && open()) {
        <vd-item-window [rows]="visibleOptions()" [active]="activeId()" />
      }
      @if (remote()) {
        @if (message(); as text) {
          <p
            class="vd-listbox__empty"
            aria-hidden="true"
            [attr.data-state]="busy() ? 'loading' : errorText() ? 'error' : null"
          >
            @if (busy()) {
              <vd-icon name="loader" />
            }
            {{ text }}
          </p>
        }
      } @else if (visibleOptions().length === 0) {
        <p class="vd-listbox__empty">{{ t().emptyText }}</p>
      }
    </div>
    @if (remote()) {
      <p class="vd-visually-hidden" role="status" aria-atomic="true">{{ message() }}</p>
    }
  `,
  host: {
    class: 'vd-combobox',
    '[attr.data-size]': 'size()',
    '[attr.data-open]': 'open() ? "" : null',
    '[attr.data-invalid]': 'showInvalid() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    // Naming attributes move to the inner combobox element.
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
  },
  providers: [
    { provide: VD_LISTBOX, useExisting: forwardRef(() => VdCombobox) },
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => VdCombobox), multi: true },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class VdCombobox<T = string> extends VdListboxBase<T> {
  readonly value = model<T | null>(null);

  readonly remote = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly errorText = input<string>();
  readonly selectedLabel = input<string>();
  readonly loadingText = input<string>();
  readonly queryChange = output<string>();

  private readonly texts = vdTexts('select', { loadingText: this.loadingText });
  private readonly chosen = signal<{ value: T; label: string } | null>(null);
  private readonly requests = remoteSearch(
    (query) => this.queryChange.emit(query),
    () => this.remote() && !this.isDisabled() && !!this.listEl()?.matches(':popover-open'),
  );

  /** An empty list says "loading" from the first keystroke, not only once the request starts. */
  protected readonly busy = computed(
    () => this.loading() || (this.requests.pending() && this.visibleOptions().length === 0),
  );
  protected readonly message = computed(() => {
    if (!this.open()) return '';
    if (this.busy()) return this.texts().loadingText;
    if (this.errorText()) return this.errorText();
    return this.visibleOptions().length ? '' : this.t().emptyText;
  });

  constructor() {
    super();
    const firstResult = computed(() =>
      this.remote() ? this.visibleOptions().find((option) => !option.disabled()) : undefined,
    );
    afterRenderEffect(() => {
      const first = firstResult();
      if (first && untracked(this.open)) this.activeId.set(first.id);
    });
  }

  isSelected(option: OptionRow<T>): boolean {
    return this.equal(option.value(), this.value());
  }

  writeValue(value: T | null): void {
    this.requests.cancel();
    if (value == null) this.chosen.set(null);
    this.value.set(value ?? null);
    this.query.set(null);
  }

  choose(option: OptionRow<T>): void {
    if (option.disabled() || this.isDisabled()) return;
    this.requests.cancel();
    if (this.remote()) this.chosen.set({ value: option.value(), label: option.textLabel() });
    if (!this.isSelected(option)) this.setValue(option.value());
    this.onChosen();
    this.closeList();
  }

  private readonly fieldRef = viewChild.required<ElementRef<HTMLElement>>('field');
  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');

  /** Text being typed; `null` when not filtering (the input shows the selected label). */
  private readonly query = signal<string | null>(null);
  protected readonly inputText = computed(() => {
    const query = this.query();
    if (query !== null) return query;
    const label = this.renderedLabel();
    if (!this.remote() || label !== undefined) return label ?? '';
    const value = this.value();
    if (value === null) return '';
    const chosen = this.chosen();
    return chosen && this.equal(chosen.value, value) ? chosen.label : (this.selectedLabel() ?? '');
  });

  protected listEl(): HTMLElement | undefined {
    return this.list()?.nativeElement;
  }

  protected anchorEl(): HTMLElement | undefined {
    return this.fieldRef()?.nativeElement;
  }

  focus(): void {
    this.inputRef().nativeElement.focus();
  }

  override isVisible(option: OptionRow<T>): boolean {
    const q = this.query();
    return this.remote() || q === null || vdMatchesQuery(option.textLabel(), q);
  }

  protected override onChosen(): void {
    this.query.set(null);
  }

  protected override openList(start: 'selected' | 'first' | 'last' = 'selected'): void {
    super.openList(start);
    if (this.remote() && this.open() && this.query() === null) this.requests.open();
  }

  protected override onClosed(): void {
    this.requests.close();
    this.query.set(null);
    if (this.hostEl.ownerDocument.activeElement !== this.inputRef().nativeElement)
      this.markTouched();
  }

  /** Whether the list was open when the press started (light dismiss may close it first). */
  private wasOpen = false;

  protected onFieldPointerDown(event: PointerEvent): void {
    this.wasOpen = this.open();
    const input = this.inputRef().nativeElement;
    // Icons and padding focus the input instead of stealing focus.
    if (event.target !== input && !this.isDisabled()) {
      event.preventDefault();
      input.focus();
    }
  }

  protected onFieldClick(event: MouseEvent): void {
    if (this.isDisabled()) return;
    const onInput = event.target === this.inputRef().nativeElement;
    if (this.open() && !onInput) this.closeList();
    else if (!this.open() && !(this.wasOpen && !onInput)) this.openList('selected');
    this.wasOpen = false;
  }

  protected onInput(event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    this.query.set(text);
    if ((event as InputEvent).isComposing) return;
    if (!this.open()) this.openList('first');
    else this.activate('first');
    if (!this.remote() || !this.open()) return;
    this.requests.search(text);
  }

  protected onBlur(): void {
    this.requests.cancel();
    this.query.set(null);
    if (!this.open()) this.markTouched();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.isComposing) return;
    const { key, altKey } = event;

    if (!this.open()) {
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        event.preventDefault();
        this.openList(key === 'ArrowUp' ? 'last' : 'selected');
      }
      return;
    }

    if (key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.closeList();
    } else if (key === 'Enter' || (altKey && key === 'ArrowUp')) {
      event.preventDefault();
      const active = this.activeOption();
      if (active) this.choose(active);
      else this.closeList();
    } else if (key === 'Tab') {
      this.closeList();
    } else if (key !== 'Home' && key !== 'End') {
      // Home/End keep moving the caret in the text field.
      this.navigate(event);
    }
  }
}
