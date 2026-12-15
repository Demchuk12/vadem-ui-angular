import type { WritableSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import type { AbstractControl, FormControl } from '@angular/forms';

interface Property<Value> {
  readonly label: string;
  read(): Value;
  write(value: Value): void;
}

export type WorkshopProperty =
  | { readonly kind: 'action'; readonly label: string; run(): void }
  | (Property<string> & { readonly kind: 'text' })
  | (Property<boolean> & { readonly kind: 'toggle' })
  | (Property<string> & { readonly kind: 'choice'; readonly values: readonly string[] })
  | (Property<number> & { readonly kind: 'number'; readonly min: number; readonly max: number });

export interface WorkshopExample {
  readonly workshopProperties: readonly WorkshopProperty[];
}

export function workshopToggle(label: string, state: WritableSignal<boolean>): WorkshopProperty {
  return { kind: 'toggle', label, read: state, write: (value) => state.set(value) };
}

export function workshopChoice<T extends string | null | undefined>(
  label: string,
  state: WritableSignal<T>,
  values: readonly NonNullable<T>[],
): WorkshopProperty {
  return {
    kind: 'choice',
    label,
    read: () => state() ?? '',
    values,
    write: (value) => {
      const option = values.find((candidate) => candidate === value);
      if (option !== undefined) state.set(option);
    },
  };
}

export function workshopNumber(
  label: string,
  state: WritableSignal<number>,
  min: number,
  max: number,
): WorkshopProperty {
  return {
    kind: 'number',
    label,
    min,
    max,
    read: state,
    write: (value) => {
      if (Number.isFinite(value)) state.set(Math.max(min, Math.min(max, value)));
    },
  };
}

export function readWorkshopProperties(instance: unknown): readonly WorkshopProperty[] {
  if (instance && typeof instance === 'object' && 'workshopProperties' in instance) {
    return (instance as WorkshopExample).workshopProperties;
  }
  return [];
}

export function workshopFormDisabled(control: AbstractControl): WorkshopProperty {
  const status = toSignal(control.statusChanges, { initialValue: control.status });
  return {
    kind: 'toggle',
    label: 'Недоступний стан',
    read: () => status() === 'DISABLED',
    write: (disabled) => (disabled ? control.disable() : control.enable()),
  };
}

export function workshopAction(label: string, run: () => void): WorkshopProperty {
  return { kind: 'action', label, run };
}

export function workshopFormText(label: string, control: FormControl<string>): WorkshopProperty {
  const value = toSignal(control.valueChanges, { initialValue: control.value });
  return { kind: 'text', label, read: value, write: (next) => control.setValue(next) };
}

export function workshopText(label: string, state: WritableSignal<string>): WorkshopProperty {
  return { kind: 'text', label, read: state, write: (value) => state.set(value) };
}

export function readWorkshopProductSetup(
  instance: unknown,
): ((compact: boolean, product: boolean) => void) | null {
  if (
    instance &&
    typeof instance === 'object' &&
    'prepareWorkshopProduct' in instance &&
    typeof instance.prepareWorkshopProduct === 'function'
  ) {
    return (compact, product) =>
      (instance.prepareWorkshopProduct as (compact: boolean, product: boolean) => void)(
        compact,
        product,
      );
  }
  return null;
}
