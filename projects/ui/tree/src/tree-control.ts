import {
  DestroyRef,
  Directive,
  Injector,
  OnInit,
  Signal,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import { VD_FIELD, VdField, VdNgControlState, vdNgControlState, vdUniqueId } from '@vadem/ui/field';

type Selection = string | null | ReadonlySet<string>;

@Directive()
export abstract class TreeControl<T extends ReadonlySet<string> = never>
  implements ControlValueAccessor, OnInit
{
  // Signal Forms type-checks the field against value even when the CVA routes sets to checked.
  readonly value = model<string | null | T>(null);
  readonly single = computed(() => {
    const key = this.value();
    return typeof key === 'string' ? key : null;
  });
  readonly checked = model<ReadonlySet<string>>(new Set());
  readonly checkable = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly touched = input<boolean | undefined>(undefined);

  protected readonly owner: TreeControl<ReadonlySet<string>> | null = inject(TreeControl, {
    optional: true,
    skipSelf: true,
  });
  protected readonly field = this.owner ? null : inject(VD_FIELD, { optional: true });
  protected readonly fieldLabel = computed(() =>
    this.field instanceof VdField ? this.field.label() : undefined,
  );
  protected readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly formDisabled = signal(false);
  private readonly state = signal<Signal<VdNgControlState> | null>(null);
  readonly isDisabled = computed(
    (): boolean => this.disabled() || this.formDisabled() || !!this.owner?.isDisabled(),
  );
  protected readonly isRequired = computed(
    (): boolean => this.required() || !!this.state()?.().required || !!this.owner?.isRequired(),
  );
  protected readonly showInvalid = computed(() => {
    const ng = this.state()?.();
    return (this.invalid() && this.touched() !== false) || !!(ng?.invalid && ng.touched);
  });
  protected readonly controlId: string | null = this.field ? vdUniqueId('vd-tree') : null;
  protected markTouched: () => void = () => undefined;
  private change: (value: Selection) => void = () => undefined;

  constructor() {
    if (this.field && this.controlId) {
      const control = {
        id: signal(this.controlId),
        invalid: this.showInvalid,
        required: this.isRequired,
        disabled: this.isDisabled,
      };
      this.field.register(control);
      this.destroyRef.onDestroy(() => this.field?.unregister(control));
    }
  }

  ngOnInit(): void {
    const ng = this.injector.get(NgControl, null, { self: true });
    if (ng) this.state.set(vdNgControlState(ng, this.destroyRef));
  }

  writeValue(value: Selection): void {
    if (this.checkable()) this.checked.set(typeof value === 'string' || !value ? new Set() : value);
    else this.value.set(typeof value === 'string' ? value : null);
  }

  registerOnChange(fn: (value: Selection) => void): void {
    this.change = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.markTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  commit(value: Selection): void {
    if (value !== (this.checkable() ? this.checked() : this.value())) {
      this.writeValue(value);
      this.change(value);
    }
  }
}
