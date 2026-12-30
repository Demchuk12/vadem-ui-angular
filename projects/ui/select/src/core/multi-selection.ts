type Equal<T> = (a: T, b: T) => boolean;

export function vdUniqueSelection<T>(values: readonly T[] | null, equal?: Equal<T>): T[] {
  if (!equal) return Array.from(new Set(values));
  const result: T[] = [];
  for (const value of values ?? []) {
    if (!result.some((item) => equal(item, value))) result.push(value);
  }
  return result;
}

export function vdToggleSelection<T>(values: readonly T[], value: T, equal?: Equal<T>): T[] {
  const matches = equal ?? ((a: T, b: T) => a === b);
  return values.some((item) => matches(item, value))
    ? values.filter((item) => !matches(item, value))
    : vdUniqueSelection([...values, value], equal);
}
