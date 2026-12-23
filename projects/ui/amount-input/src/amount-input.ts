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
import { FormValueControl, transformedValue } from '@angular/forms/signals';
import { VD_FIELD, VdField, VdNgControlState, vdNgControlState, vdUniqueId } from '@vadem/ui/field';
import { VdInputGroup, VdInputSize } from '@vadem/ui/input';
import { VdLocale, vdTexts } from '@vadem/ui/locale';
import { vdCurrencyInfo, vdFormatAmount, vdParseAmount } from './core/amount';

export type VdAmountInputSize = VdInputSize;

/** Money or quantity field that reads locale-formatted text. Spec: specs/amount-input.md */
@Component({
  selector: 'vd-amount-input',
  imports: [VdInputGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'vd-amount-input',
    '[attr.data-size]': 'size()',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-readonly]': 'readonly() ? "" : null',
    '[attr.data-invalid]': 'showInvalid() ? "" : null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
  },
  template: `
    <vd-input-group class="vd-amount-input__group">
      <input
        #amount
        class="vd-input"
        type="text"
        autocomplete="off"
        [id]="controlId"
        [attr.data-size]="size()"
        [attr.inputmode]="(minValue() ?? 0) < 0 ? 'text' : 'decimal'"
        [value]="text()"
        [placeholder]="placeholder()"
        [disabled]="isDisabled()"
        [readOnly]="readonly()"
        [required]="isRequired()"
        [attr.aria-label]="fieldLabel?.() ? null : ariaLabel()"
        [attr.aria-labelledby]="fieldLabel?.() ? null : ariaLabelledby()"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-invalid]="showInvalid() || null"
        [attr.data-invalid]="showInvalid() ? '' : null"
        (focus)="draft.set(amount.value)"
        (input)="edit(amount.value)"
        (blur)="blur()"
        (keydown)="onKeydown($event)"
      />
      @if (info(); as currency) {
        <span class="vd-amount-input__currency" dir="ltr" aria-hidden="true">{{
          currency.symbol
        }}</span>
      }
    </vd-input-group>
    @if (message(); as error) {
      <p class="vd-amount-input__error" [id]="errorId">{{ error }}</p>
    }
  `,
})
export class VdAmountInput implements FormValueControl<number | null>, OnInit {
  readonly value = model<number | null>(null);
  readonly currency = input<string>();
  readonly locale = input(inject(LOCALE_ID));
  readonly fractionDigits = input<number>();
  readonly minValue = input<number | null>(null);
  readonly maxValue = input<number | null>(null);
  readonly size = input<VdAmountInputSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  // eslint-disable-next-line @angular-eslint/no-input-rename -- FormValueControl.touched excludes the unset state.
  readonly touchedState = input<boolean | undefined>(undefined, { alias: 'touched' });
  readonly placeholder = input('');
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  readonly errorLabel = input<string>();
  readonly rangeLabel = input<VdLocale['amountInput']['rangeLabel']>();
  readonly touch = output<void>();

  private readonly t = vdTexts('amountInput', {
    errorLabel: this.errorLabel,
    rangeLabel: this.rangeLabel,
  });
  protected readonly info = computed(() => {
    const currency = this.currency();
    return currency ? vdCurrencyInfo(currency, this.locale()) : null;
  });
  private readonly options = computed(() => ({
    locale: this.locale(),
    currency: this.currency(),
    fractionDigits: this.fractionDigits() ?? this.info()?.digits ?? 2,
  }));
  private readonly raw = transformedValue<number | null, { text: string | null }>(this.value, {
    format: () => ({ text: null }),
    parse: ({ text }) => {
      if (!text?.trim()) return { value: null };
      const value = vdParseAmount(text, this.options());
      return value === null
        ? { value, error: { kind: 'amount', message: this.t().errorLabel } }
        : { value };
    },
  });
  protected readonly draft = linkedSignal(() => this.raw().text);
  protected readonly text = computed(() => this.draft() ?? this.format(this.value()) ?? '');
  /** Messages show after blur, until the text changes, a value arrives or the form is reset. */
  private readonly feedback = linkedSignal<{ raw: unknown; touched: boolean }, boolean>({
    source: () => ({
      raw: this.raw(),
      touched: this.touchedState() ?? !!this.ngSource()?.().touched,
    }),
    computation: ({ raw, touched }, previous) =>
      !!previous?.value && raw === previous.source.raw && (touched || !previous.source.touched),
  });
  private readonly outsideRange = computed(() => {
    const value = this.value(),
      min = this.minValue(),
      max = this.maxValue();
    return value !== null && ((min !== null && value < min) || (max !== null && value > max));
  });
  protected readonly message = computed(() => {
    if (!this.feedback() || this.readonly() || this.isDisabled()) return null;
    if (this.raw.parseErrors().length) return this.t().errorLabel;
    return this.outsideRange()
      ? this.t().rangeLabel(this.format(this.minValue()), this.format(this.maxValue()))
      : null;
  });

  protected readonly controlId = vdUniqueId('vd-amount-input');
  protected readonly errorId = this.controlId + '-error';
  private readonly field = inject(VD_FIELD, { optional: true });
  protected readonly fieldLabel = inject(VdField, { optional: true })?.label;
  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('amount');
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ngSource = signal<Signal<VdNgControlState> | null>(null);
  protected readonly isRequired = computed(() => this.required() || !!this.ngSource()?.().required);
  protected readonly isDisabled = computed(() => this.disabled() || !!this.ngSource()?.().disabled);
  protected readonly showInvalid = computed(() => {
    const ng = this.ngSource()?.();
    return (
      !!this.message() ||
      (this.invalid() && this.touchedState() !== false) ||
      !!(ng?.invalid && ng.touched)
    );
  });
  protected readonly describedBy = computed(
    () =>
      [this.field?.describedBy(), this.message() ? this.errorId : null].filter(Boolean).join(' ') ||
      null,
  );

  constructor() {
    const control = {
      id: signal(this.controlId),
      invalid: this.showInvalid,
      required: this.isRequired,
      disabled: this.isDisabled,
    };
    this.field?.register(control);
    this.destroyRef.onDestroy(() => this.field?.unregister(control));
  }
  ngOnInit(): void {
    const ng = this.injector.get(NgControl, null, { self: true, optional: true });
    this.ngSource.set(vdNgControlState(ng, this.destroyRef));
  }
  focus(options?: FocusOptions): void {
    this.inputRef().nativeElement.focus(options);
  }
  private format(value: number | null): string | null {
    return value === null ? null : vdFormatAmount(value, this.options());
  }
  protected edit(text: string): void {
    if (this.isDisabled() || this.readonly()) return;
    this.raw.set({ text });
  }
  protected onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter' || event.isComposing || this.readonly() || this.isDisabled()) return;
    if (!this.raw.parseErrors().length && !this.outsideRange()) {
      this.draft.set(this.format(this.value()) ?? '');
    }
  }
  protected blur(): void {
    if (!this.isDisabled() && !this.readonly()) {
      this.feedback.set(true);
      if (!this.message()) this.draft.set(null);
    }
    this.touch.emit();
  }
}
