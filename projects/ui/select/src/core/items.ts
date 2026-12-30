export interface VdSelectItem<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface OptionRow<T> {
  id: string;
  value(): T;
  textLabel(): string;
  disabled(): boolean;
}

/** A value keeps its row id when `items` is replaced, so the active row never changes its meaning. */
export function itemRows<T>(
  items: readonly VdSelectItem<T>[],
  createId: () => string,
  previous: readonly OptionRow<T>[] = [],
): OptionRow<T>[] {
  const ids = new Map(previous.map((row) => [row.value(), row.id]));
  const reuse = (value: T): string | undefined => {
    const id = ids.get(value);
    ids.delete(value);
    return id;
  };
  return items.map((item) => ({
    id: reuse(item.value) ?? createId(),
    value: () => item.value,
    textLabel: () => item.label,
    disabled: () => item.disabled ?? false,
  }));
}
