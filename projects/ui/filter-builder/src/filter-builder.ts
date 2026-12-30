import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  viewChild,
  viewChildren,
} from '@angular/core';
import { VdButton } from '@vadem/ui/button';
import { VdDatePicker } from '@vadem/ui/calendar';
import { vdUniqueId } from '@vadem/ui/field';
import { VdIcon } from '@vadem/ui/icon';
import { VdInput } from '@vadem/ui/input';
import { VD_LOCALE, vdLocaleEn, vdTexts } from '@vadem/ui/locale';
import { VdSegment, VdSegmented } from '@vadem/ui/segmented';
import { VdSelect, VdMultiSelect } from '@vadem/ui/select';
import {
  add,
  update,
  remove,
  changeField,
  changeOperator,
  isRange,
  operators,
  unary,
  type Item,
  type VdFilterCondition,
  type VdFilterField,
  type VdFilterGroup,
  type VdFilterOperator,
  type VdFilterValue,
} from './core/filter';

@Component({
  selector: 'vd-filter-builder',
  imports: [
    VdButton,
    VdIcon,
    VdSelect,
    VdSegmented,
    VdSegment,
    VdInput,
    VdDatePicker,
    VdMultiSelect,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'vd-filter-builder',
    role: 'group',
    '[attr.aria-label]': 'name().label',
    '[attr.data-disabled]': 'disabled() ? "" : null',
  },
  templateUrl: './filter-builder.html',
})
export class VdFilterBuilder {
  readonly fields = input.required<readonly VdFilterField[]>();
  readonly value = model<VdFilterGroup>({ id: 'root', match: 'all', items: [] });
  readonly maxDepth = input(2);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly label = input<string>();
  protected readonly name = vdTexts('filterBuilder', { label: this.label });
  protected readonly t = inject(VD_LOCALE).filterBuilder ?? vdLocaleEn.filterBuilder!;
  protected readonly fieldItems = computed(() =>
    this.fields().map(({ id, label }) => ({ value: id, label })),
  );
  protected readonly byId = computed(
    () =>
      new Map(
        this.fields().map((field) => [
          field.id,
          {
            ...field,
            operators: operators[field.type].map((value) => ({
              value,
              label: this.t.operators[value],
            })),
          },
        ]),
      ),
  );
  protected readonly unary = unary;
  protected readonly bounds = ['from', 'to'] as const;
  protected readonly single = ['value'] as const;
  private readonly injector = inject(Injector);
  private readonly fieldControls = viewChildren<VdSelect<string>>('fieldControl');
  private readonly groups = viewChildren(VdFilterBuilder);
  private readonly removals = viewChildren('removeButton', { read: ElementRef });
  private readonly addButton = viewChild.required('addButton', { read: ElementRef });

  protected match(match: string | null) {
    if (match === 'all' || match === 'any') this.value.set({ ...this.value(), match });
  }
  protected replace(item: Item) {
    this.value.set(update(this.value(), item));
  }
  protected selectField(row: VdFilterCondition, id: string | null) {
    const field = id === null ? undefined : this.byId().get(id);
    if (field) this.replace(changeField(row, this.byId().get(row.field), field));
  }
  protected selectOperator(row: VdFilterCondition, op: VdFilterOperator | null) {
    if (op) this.replace(changeOperator(row, op));
  }
  protected choices(value: VdFilterValue): string[] {
    return Array.isArray(value) ? value : [];
  }
  protected bound(value: VdFilterValue, key: 'from' | 'to' | 'value') {
    return key === 'value' ? value : isRange(value) ? value[key] : null;
  }
  protected inputValue(input: HTMLInputElement) {
    if (input.type !== 'number') return input.value;
    return Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : null;
  }
  protected edit(row: VdFilterCondition, value: VdFilterValue) {
    this.replace({ ...row, value });
  }
  protected editBound(
    row: VdFilterCondition,
    key: 'from' | 'to' | 'value',
    value: string | number | null,
  ) {
    if (key === 'value') return this.edit(row, value);
    const range = isRange(row.value) ? row.value : { from: null, to: null };
    this.edit(row, { ...range, [key]: value });
  }
  private nextId(): string {
    let id: string;
    do {
      id = vdUniqueId('filter');
    } while (this.value().items.some((item) => item.id === id));
    return id;
  }
  protected append(nested: boolean) {
    const field = this.fields()[0];
    if (!field) return;
    const row: VdFilterCondition = {
      id: this.nextId(),
      field: field.id,
      operator: operators[field.type][0],
      value: null,
    };
    const item: Item = nested ? { id: this.nextId(), match: 'all', items: [row] } : row;
    this.value.set(add(this.value(), item));
    afterNextRender(
      () => {
        const editor = nested ? this.groups().at(-1) : this;
        editor?.fieldControls().at(-1)?.focus();
      },
      { injector: this.injector },
    );
  }
  protected discard(index: number) {
    const group = this.value();
    const next = group.items.slice(0, index).filter((item) => 'field' in item).length;
    this.value.set(remove(group, group.items[index].id));
    afterNextRender(
      () => {
        const buttons = this.removals();
        (buttons[next] ?? buttons[next - 1] ?? this.addButton()).nativeElement.focus();
      },
      { injector: this.injector },
    );
  }
}
