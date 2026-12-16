import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  output,
} from '@angular/core';
import { VdButton } from '@vadem/ui/button';
import { vdTexts } from '@vadem/ui/locale';

/**
 * Contextual action bar for multi-selected rows or items.
 * Reveals when `count > 0`, announces the selection count politely, and emits `clear` on
 * the clear action or Escape. Spec: specs/bulk-bar.md.
 */
@Component({
  selector: 'vd-bulk-bar',
  imports: [VdButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'vd-bulk-bar',
    role: 'region',
    '[attr.aria-label]': 't().label',
    '[attr.data-sticky]': 'sticky() ? "" : null',
    '[hidden]': '!open()',
    '(keydown.escape)': 'onEscape($event)',
  },
  template: `
    <span class="vd-bulk-bar__count" role="status" aria-live="polite" aria-atomic="true">
      {{ open() ? summary() : '' }}
    </span>
    <div class="vd-bulk-bar__actions">
      <ng-content />
      @if (showClear()) {
        <button
          vdButton
          type="button"
          size="sm"
          variant="ghost"
          class="vd-bulk-bar__clear"
          (click)="clear.emit()"
        >
          {{ t().clearLabel }}
        </button>
      }
    </div>
  `,
})
export class VdBulkBar {
  /** Number of selected items. The bar is hidden when count <= 0. */
  readonly count = input.required<number>();
  /** Accessible name of the landmark region. */
  readonly label = input<string>();
  /** Formatter for the live selection count. */
  readonly selectionLabel = input<(count: number) => string>();
  /** Label for the built-in clear button. */
  readonly clearLabel = input<string>();
  /** Show the built-in clear selection button. */
  readonly showClear = input(true, { transform: booleanAttribute });
  /** Dock the bar to the bottom of the viewport with safe-area padding. */
  readonly sticky = input(false, { transform: booleanAttribute });
  /** Emitted when the user activates the clear button or presses Escape inside the bar. */
  readonly clear = output<void>();

  protected readonly t = vdTexts('bulkBar', {
    label: this.label,
    selectionLabel: this.selectionLabel,
    clearLabel: this.clearLabel,
  });
  protected readonly open = computed(() => this.count() > 0);
  protected readonly summary = computed(() => this.t().selectionLabel(this.count()));

  protected onEscape(event: Event): void {
    if (!this.open()) return;
    event.stopPropagation();
    this.clear.emit();
  }
}
