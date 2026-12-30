import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  LOCALE_ID,
  OnInit,
  Signal,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgControl } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { VdButton } from '@vadem/ui/button';
import { VD_FIELD, vdNgControlState, VdNgControlState, vdUniqueId } from '@vadem/ui/field';
import { vdToday } from '@vadem/ui/calendar';
import { VdIcon } from '@vadem/ui/icon';
import { VdInputSize } from '@vadem/ui/input';
import { vdIsActivationKey } from '@vadem/ui/keyboard';
import { VD_LOCALE, vdLocaleEn } from '@vadem/ui/locale';
import { VD_POPOVER, VdPopover } from '@vadem/ui/popover';
import { Mode, periodAt, periodIndex, periodLabel, periodTarget } from './core/period';

@Component({
  selector: 'vd-month-picker',
  imports: [VD_POPOVER, VdButton, VdIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'vd-month-picker',
    '(focusout)': 'leave($event)',
    '[attr.data-invalid]': 'showInvalid() ? "" : null',
  },
  template: `
    <button
      type="button"
      #trigger
      class="vd-input vd-month-picker__trigger"
      [id]="id"
      [vdPopoverTrigger]="panel"
      [disabled]="isDisabled()"
      [attr.aria-disabled]="readonly() || null"
      [attr.aria-describedby]="describedBy()"
      [attr.aria-invalid]="showInvalid() || null"
      [attr.data-size]="size()"
      [attr.data-invalid]="showInvalid() ? '' : null"
      (keydown)="triggerKey($event)"
    >
      <span [id]="valueId">{{ display() || prompt() }}</span> <vd-icon name="calendar" />
    </button>
    <div
      vdPopover
      #panel="vdPopover"
      class="vd-month-picker__panel"
      [attr.aria-label]="prompt()"
      (beforetoggle)="beforeToggle($event)"
      (toggle)="opened($event)"
      (focusout)="leavePanel($event)"
    >
      <div class="vd-calendar">
        <div class="vd-calendar__header">
          <button
            type="button"
            class="vd-calendar__nav"
            [disabled]="page() <= low()"
            [attr.aria-label]="mode() === 'year' ? t.previousPage : t.previousYear"
            (click)="move(active() - 12)"
          >
            <vd-icon name="chevron-left" />
          </button>
          <span class="vd-calendar__title" [id]="titleId" aria-live="polite">{{ title() }}</span>
          <button
            type="button"
            class="vd-calendar__nav"
            [disabled]="page() + 11 >= high()"
            [attr.aria-label]="mode() === 'year' ? t.nextPage : t.nextYear"
            (click)="move(active() + 12)"
          >
            <vd-icon name="chevron-right" />
          </button>
        </div>
        <table class="vd-calendar__grid" role="grid" [attr.aria-labelledby]="titleId">
          <tbody>
            @for (row of rows(); track $index) {
              <tr>
                @for (cell of row; track $index) {
                  <td
                    role="gridcell"
                    class="vd-calendar__day"
                    [attr.data-value]="cell.value"
                    [attr.aria-selected]="cell.value === value()"
                    [attr.aria-label]="cell.label"
                    [attr.aria-disabled]="cell.disabled || null"
                    [attr.tabindex]="cell.index === active() ? 0 : -1"
                    (focus)="move(cell.index)"
                    (keydown)="navigate($event, cell.index)"
                    (click)="choose(cell.index)"
                  >
                    {{ cell.text }}
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
        @if (clearable() && value() !== null) {
          <button vdButton variant="ghost" size="sm" type="button" (click)="clear()">
            {{ clearLabel }}
          </button>
        }
      </div>
    </div>
  `,
})
export class VdMonthPicker implements FormValueControl<string | null>, OnInit {
  readonly value = model<string | null>(null);
  readonly mode = input<Mode>('month');
  readonly min = input<string | undefined, unknown>(undefined, {
    transform: (v) => (typeof v === 'string' ? v : undefined),
  });
  readonly max = input<string | undefined, unknown>(undefined, {
    transform: (v) => (typeof v === 'string' ? v : undefined),
  });
  readonly locale = input(inject(LOCALE_ID));
  readonly size = input<VdInputSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Shows a button in the dialog that clears the value. */
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly touched = input(true, { transform: booleanAttribute });
  readonly touch = output<void>();
  protected readonly t = inject(VD_LOCALE).monthPicker ?? vdLocaleEn.monthPicker!;
  protected readonly clearLabel = this.t.clearLabel ?? vdLocaleEn.monthPicker!.clearLabel;
  protected readonly prompt = computed(() =>
    this.mode() === 'year' ? this.t.yearLabel : this.t.monthLabel,
  );
  protected readonly id = vdUniqueId('vd-month-picker');
  protected readonly titleId = this.id + '-title';
  /** A field label names the button instead of its text, so the value is also its description. */
  protected readonly valueId = this.id + '-value';
  protected readonly field = inject(VD_FIELD, { optional: true });
  protected readonly describedBy = computed(() =>
    this.field ? [this.valueId, this.field.describedBy()].filter(Boolean).join(' ') : null,
  );
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly popup = viewChild.required(VdPopover);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ng = signal<Signal<VdNgControlState> | null>(null);
  protected readonly isDisabled = computed(() => this.disabled() || !!this.ng()?.().disabled);
  private readonly locked = computed(() => this.isDisabled() || this.readonly());
  protected readonly low = computed(
    () => periodIndex(this.min(), this.mode()) ?? (this.mode() === 'year' ? 100 : 1200),
  );
  protected readonly high = computed(
    () => periodIndex(this.max(), this.mode()) ?? (this.mode() === 'year' ? 9999 : 119999),
  );
  private readonly selected = computed(() => periodIndex(this.value(), this.mode()));
  protected readonly display = computed(() =>
    this.selected() === null ? '' : periodLabel(this.value()!, this.mode(), this.locale()),
  );
  protected readonly showInvalid = computed(() => {
    const selected = this.selected(),
      ng = this.ng()?.();
    return (
      (this.value() !== null &&
        (selected === null || selected < this.low() || selected > this.high())) ||
      (this.invalid() && this.touched() !== false) ||
      !!(ng?.invalid && ng.touched)
    );
  });
  private readonly initial = computed(() =>
    this.clamp(
      this.selected() ??
        periodIndex(vdToday().slice(0, this.mode() === 'year' ? 4 : 7), this.mode())!,
    ),
  );
  protected readonly active = linkedSignal(() => this.initial());
  protected readonly page = computed(() => this.active() - (this.active() % 12));
  protected readonly title = computed(() =>
    this.mode() === 'year'
      ? periodAt(this.page(), 'year') + ' – ' + periodAt(this.page() + 11, 'year')
      : periodAt(this.page(), 'month').slice(0, 4),
  );
  protected readonly rows = computed(() =>
    Array.from({ length: 4 }, (_, row) =>
      Array.from({ length: 3 }, (_, col) => {
        const index = this.page() + row * 3 + col;
        const value = periodAt(index, this.mode());
        return {
          index,
          value,
          disabled: index < this.low() || index > this.high(),
          label: periodLabel(value, this.mode(), this.locale()),
          text: periodLabel(value, this.mode(), this.locale(), true),
        };
      }),
    ),
  );
  private readonly requestFocus = signal(false);
  constructor() {
    const control = {
      id: signal(this.id),
      invalid: this.showInvalid,
      required: computed(() => this.required() || !!this.ng()?.().required),
      disabled: this.isDisabled,
    };
    this.field?.register(control);
    this.destroyRef.onDestroy(() => this.field?.unregister(control));
    afterRenderEffect(() => {
      if (this.locked()) this.popup().hide();
      if (this.requestFocus()) {
        this.requestFocus.set(false);
        this.popup().el.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
      }
    });
  }
  ngOnInit(): void {
    this.ng.set(
      vdNgControlState(this.injector.get(NgControl, null, { self: true }), this.destroyRef),
    );
  }
  focus(options?: FocusOptions): void {
    this.trigger().nativeElement.focus(options);
  }
  private clamp(index: number): number {
    return Math.max(this.low(), Math.min(this.high(), index));
  }
  protected beforeToggle(event: Event): void {
    if ((event as ToggleEvent).newState !== 'open') return;
    if (this.locked()) event.preventDefault();
    else this.active.set(this.initial());
  }
  protected opened(event: Event): void {
    if ((event as ToggleEvent).newState === 'open' && !this.locked()) this.requestFocus.set(true);
  }
  protected triggerKey(event: KeyboardEvent): void {
    if (this.locked()) return;
    if (event.altKey && event.key === 'ArrowDown') {
      event.preventDefault();
      this.trigger().nativeElement.click();
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      this.value.set(null);
    }
  }
  protected move(index: number): void {
    this.active.set(this.clamp(index));
  }
  protected navigate(event: KeyboardEvent, index: number): void {
    if (vdIsActivationKey(event.key)) {
      event.preventDefault();
      this.choose(index);
      return;
    }
    const rtl =
      this.host.ownerDocument.defaultView?.getComputedStyle(this.host).direction === 'rtl';
    const next = periodTarget(event.key, index, rtl);
    if (next === null) return;
    event.preventDefault();
    this.move(next);
    this.requestFocus.set(true);
  }
  protected choose(index: number): void {
    if (this.locked() || index < this.low() || index > this.high()) return;
    this.value.set(periodAt(index, this.mode()));
    this.popup().hide();
    this.focus();
  }
  protected clear(): void {
    if (this.locked()) return;
    this.value.set(null);
    this.popup().hide();
    this.focus();
  }
  protected leavePanel(event: FocusEvent): void {
    if (event.relatedTarget && !this.popup().el.contains(event.relatedTarget as Node))
      this.popup().hide();
  }
  protected leave(event: FocusEvent): void {
    if (!this.host.contains(event.relatedTarget as Node | null)) this.touch.emit();
  }
}
