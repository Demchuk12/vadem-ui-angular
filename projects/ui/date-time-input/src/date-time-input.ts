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
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { NgControl } from '@angular/forms';
import { FormValueControl, transformedValue } from '@angular/forms/signals';
import {
  VD_FIELD,
  VdFieldContext,
  VdFieldControl,
  vdNgControlState,
  VdNgControlState,
  vdUniqueId,
} from '@vadem/ui/field';
import { VdDatePicker, VdDatePickerSize, vdParseDate } from '@vadem/ui/calendar';
import { VdTimeInput } from '@vadem/ui/time-input';
import { VD_LOCALE, vdLocaleEn } from '@vadem/ui/locale';
import { splitDateTime, timeBounds, validPair } from './core/date-time';

interface Draft {
  date: string | null;
  time: string;
  text?: string;
  badTime?: boolean;
}

@Component({
  selector: 'vd-date-time-input',
  imports: [VdDatePicker, VdTimeInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  viewProviders: [{ provide: VD_FIELD, useExisting: forwardRef(() => VdDateTimeInput) }],
  host: {
    class: 'vd-date-time-input',
    '[attr.data-size]': 'size()',
    '[attr.data-invalid]': 'showInvalid() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-readonly]': 'readonly() ? "" : null',
    '(focusout)': 'leave($event)',
  },
  template: `
    <div role="group" class="vd-date-time-input__fields" [attr.aria-label]="t.groupLabel">
      <div class="vd-date-time-input__part">
        <label [attr.for]="dateId()">{{ t.dateLabel }}</label>
        <vd-date-picker
          [value]="raw().text === undefined ? raw().date : null"
          [draftText]="raw().text"
          [locale]="locale()"
          [min]="minimum()?.date ?? null"
          [max]="maximum()?.date ?? null"
          [size]="size()"
          [disabled]="isDisabled()"
          [readonly]="readonly()"
          [required]="isRequired()"
          [invalid]="showInvalid()"
          (input)="typeDate($event)"
          (valueChange)="setDate($event)"
          (focusout)="finishDate($event)"
          (keydown.enter)="finishDate($event)"
        />
      </div>
      <div class="vd-date-time-input__part">
        <label [for]="timeId">{{ t.timeLabel }}</label>
        <input
          type="time"
          vdTimeInput
          [id]="timeId"
          [value]="raw().time"
          [size]="size()"
          [min]="bounds().min"
          [max]="bounds().max"
          [step]="stepSeconds()"
          [disabled]="isDisabled()"
          [readOnly]="readonly()"
          [required]="isRequired()"
          [invalid]="showInvalid()"
          (input)="typeTime($event)"
          (keydown.enter)="feedback.set(true)"
        />
      </div>
    </div>
    @if (parseError()) {
      <p class="vd-date-time-input__error" role="alert" [id]="errorId">{{ t.errorLabel }}</p>
    }
  `,
})
export class VdDateTimeInput implements FormValueControl<string | null>, VdFieldContext, OnInit {
  readonly value = model<string | null>(null);
  readonly minDateTime = input<string | null>(null);
  readonly maxDateTime = input<string | null>(null);
  readonly minuteStep = input(1);
  readonly locale = input(inject(LOCALE_ID));
  readonly size = input<VdDatePickerSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly touched = input(true, { transform: booleanAttribute });
  readonly touch = output<void>();
  protected readonly t = inject(VD_LOCALE).dateTimeInput ?? vdLocaleEn.dateTimeInput!;
  protected readonly timeId = vdUniqueId('vd-date-time');
  protected readonly errorId = this.timeId + '-error';
  private readonly field = inject(VD_FIELD, { optional: true, skipSelf: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ng = signal<Signal<VdNgControlState> | null>(null);
  protected readonly isDisabled = computed(() => this.disabled() || !!this.ng()?.().disabled);
  protected readonly isRequired = computed(() => this.required() || !!this.ng()?.().required);
  protected readonly minimum = computed(() => splitDateTime(this.minDateTime()));
  protected readonly maximum = computed(() => splitDateTime(this.maxDateTime()));
  protected readonly stepSeconds = computed(() =>
    Number.isInteger(this.minuteStep()) && this.minuteStep() > 0 ? this.minuteStep() * 60 : 60,
  );
  protected readonly raw = transformedValue<string | null, Draft>(this.value, {
    format: (value) => splitDateTime(value) ?? { date: null, time: '' },
    parse: (draft) => {
      const { date, time, text, badTime } = draft;
      if (!(text?.trim() ?? date) && !time && !badTime) return { value: null };
      if (text !== undefined || badTime || !this.valid(date, time))
        return { value: null, error: { kind: 'dateTime', message: this.t.errorLabel } };
      return { value: date + 'T' + time };
    },
  });
  protected readonly bounds = computed(() =>
    timeBounds(this.raw().date, this.minimum(), this.maximum()),
  );
  protected readonly feedback = signal(false);
  protected readonly parseError = computed(
    () => this.feedback() && this.raw.parseErrors().length > 0,
  );
  protected readonly showInvalid = computed(() => {
    const ng = this.ng()?.(),
      pair = splitDateTime(this.value());
    return (
      this.parseError() ||
      (this.value() !== null && (!pair || !this.valid(pair.date, pair.time))) ||
      (this.invalid() && this.touched() !== false) ||
      !!(ng?.invalid && ng.touched)
    );
  });
  readonly describedBy = computed(
    () =>
      [this.field?.describedBy(), this.parseError() ? this.errorId : null]
        .filter(Boolean)
        .join(' ') || null,
  );
  private readonly parts = signal<VdFieldControl[]>([]);
  protected readonly dateId = computed(
    () =>
      this.parts()
        .find((part) => part.id() !== this.timeId)
        ?.id() ?? null,
  );
  private readonly control = {
    id: computed(() => this.dateId() ?? ''),
    invalid: this.showInvalid,
    required: this.isRequired,
    disabled: this.isDisabled,
  };
  constructor() {
    this.field?.register(this.control);
    this.destroyRef.onDestroy(() => this.field?.unregister(this.control));
  }
  register(control: VdFieldControl): void {
    this.parts.update((parts) => [...parts, control]);
  }
  unregister(control: VdFieldControl): void {
    this.parts.update((parts) => parts.filter((part) => part !== control));
  }
  ngOnInit(): void {
    this.ng.set(
      vdNgControlState(this.injector.get(NgControl, null, { self: true }), this.destroyRef),
    );
  }
  focus(options?: FocusOptions): void {
    this.host.querySelector('input')?.focus(options);
  }
  private valid(date: string | null, time: string): boolean {
    return validPair(date, time, this.minimum(), this.maximum(), this.stepSeconds());
  }
  private edit(change: Partial<Draft>): void {
    if (this.isDisabled() || this.readonly()) return;
    this.feedback.set(false);
    this.raw.update((draft) => ({ ...draft, ...change }));
  }
  protected typeDate(event: Event): void {
    this.edit({ text: (event.target as HTMLInputElement).value });
  }
  protected setDate(date: string | null): void {
    this.edit({ date, text: undefined });
  }
  protected finishDate(event: Event): void {
    const text = this.raw().text;
    if ((event.target as HTMLElement).tagName !== 'INPUT') return;
    if (text !== undefined) {
      const date = vdParseDate(text, this.locale());
      if (!text.trim() || date) this.setDate(date);
    }
    if (event.type === 'keydown') this.feedback.set(true);
  }
  protected typeTime(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.edit({ time: input.value, badTime: input.validity.badInput });
  }
  protected leave(event: FocusEvent): void {
    if (this.host.contains(event.relatedTarget as Node | null)) return;
    this.feedback.set(true);
    this.touch.emit();
  }
}
