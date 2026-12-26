type Equal<T> = (a: T, b: T) => boolean;

export function vdUniqueSelection<T>(
  values: readonly T[] | null,
  equal: Equal<T> = (a, b) => a === b,
): T[] {
  const result: T[] = [];
  for (const value of values ?? []) {
    if (!result.some((item) => equal(item, value))) result.push(value);
  }
  return result;
}

export function vdToggleSelection<T>(
  values: readonly T[],
  value: T,
  equal: Equal<T> = (a, b) => a === b,
): T[] {
  return values.some((item) => equal(item, value))
    ? values.filter((item) => !equal(item, value))
    : vdUniqueSelection([...values, value], equal);
}
