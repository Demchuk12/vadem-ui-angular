import { vdParseIso } from '@vadem/ui/calendar';
import { vdNormalize } from '@vadem/ui/keyboard';

export const operators = {
  text: ['contains', 'notContains', 'equals', 'notEquals', 'startsWith', 'isEmpty', 'isNotEmpty'],
  number: [
    'equals',
    'notEquals',
    'less',
    'lessOrEqual',
    'greater',
    'greaterOrEqual',
    'between',
    'isEmpty',
    'isNotEmpty',
  ],
  date: ['on', 'before', 'after', 'between', 'isEmpty', 'isNotEmpty'],
  boolean: ['isTrue', 'isFalse'],
  choice: ['isAnyOf', 'isNoneOf', 'isEmpty', 'isNotEmpty'],
} as const;
export type VdFilterFieldType = keyof typeof operators;
export type VdFilterOperator = (typeof operators)[VdFilterFieldType][number];
export interface VdFilterField {
  id: string;
  label: string;
  type: VdFilterFieldType;
  options?: readonly { value: string; label: string }[];
}
type Bound = string | number | null;
export type VdFilterValue = Bound | boolean | readonly string[] | { from: Bound; to: Bound };
export interface VdFilterCondition {
  id: string;
  field: string;
  operator: VdFilterOperator;
  value: VdFilterValue;
}
export type Item = VdFilterCondition | VdFilterGroup;
export interface VdFilterGroup {
  id: string;
  match: 'all' | 'any';
  items: readonly Item[];
}

export function unary(op: VdFilterOperator): boolean {
  return op === 'isEmpty' || op === 'isNotEmpty' || op === 'isTrue' || op === 'isFalse';
}
export function isRange(value: VdFilterValue): value is { from: Bound; to: Bound } {
  return !!value && typeof value === 'object' && 'from' in value && 'to' in value;
}
function validBound(type: VdFilterFieldType, value: unknown): value is number | string {
  return type === 'number'
    ? Number.isFinite(value)
    : typeof value === 'string' && !!vdParseIso(value);
}
function validOperator(field: VdFilterField, op: VdFilterOperator) {
  return operators[field.type].some((candidate) => candidate === op);
}
function hasOption(field: VdFilterField, value: string) {
  return field.options?.some((option) => option.value === value);
}

function complete({ operator, value }: VdFilterCondition, field: VdFilterField): boolean {
  if (!validOperator(field, operator)) return false;
  if (unary(operator)) return true;
  if (operator === 'between')
    return (
      isRange(value) &&
      validBound(field.type, value.from) &&
      validBound(field.type, value.to) &&
      value.from <= value.to
    );
  if (field.type === 'choice')
    return Array.isArray(value) && value.length > 0 && value.every((v) => hasOption(field, v));
  if (field.type === 'text') return typeof value === 'string' && !!vdNormalize(value);
  return validBound(field.type, value);
}

/** Removes incomplete conditions and empty subgroups before submitting the draft. */
export function vdFilterComplete(
  group: VdFilterGroup,
  fields: readonly VdFilterField[],
): VdFilterGroup {
  const items: Item[] = [];
  for (const item of group.items) {
    if ('items' in item) {
      const child = vdFilterComplete(item, fields);
      if (child.items.length) items.push(child);
    } else {
      const field = fields.find((f) => f.id === item.field);
      if (field && complete(item, field))
        items.push(unary(item.operator) ? { ...item, value: null } : item);
    }
  }
  return { ...group, items };
}

function matches({ operator: op, value }: VdFilterCondition, raw: unknown): boolean {
  const empty = raw == null || raw === '' || (Array.isArray(raw) && !raw.length);
  if (op === 'isEmpty') return empty;
  if (op === 'isNotEmpty') return !empty;
  if (op === 'isTrue') return raw === true;
  if (op === 'isFalse') return raw === false;
  if (empty) return op === 'notEquals' || op === 'notContains' || op === 'isNoneOf';
  if (Array.isArray(value)) {
    const overlap = (Array.isArray(raw) ? raw : [raw]).some((v) => value.includes(v));
    return op === 'isAnyOf' ? overlap : !overlap;
  }
  const range = isRange(value);
  const target = range ? value.from : value;
  if (typeof target === 'number') {
    if (typeof raw !== 'number' || !Number.isFinite(raw)) return false;
    if (range) return typeof value.to === 'number' && raw >= target && raw <= value.to;
    switch (op) {
      case 'less':
        return raw < target;
      case 'lessOrEqual':
        return raw <= target;
      case 'greater':
        return raw > target;
      case 'greaterOrEqual':
        return raw >= target;
      default:
        return op === 'equals' ? raw === target : raw !== target;
    }
  }
  if (typeof target !== 'string' || typeof raw !== 'string') return false;
  if (range || op === 'on' || op === 'before' || op === 'after') {
    const day = raw.split('T', 1)[0];
    if (!vdParseIso(day)) return false;
    if (range) return typeof value.to === 'string' && day >= target && day <= value.to;
    return op === 'before' ? day < target : op === 'after' ? day > target : day === target;
  }
  const text = vdNormalize(raw);
  const query = vdNormalize(target);
  switch (op) {
    case 'startsWith':
      return text.startsWith(query);
    case 'contains':
      return text.includes(query);
    case 'notContains':
      return !text.includes(query);
    case 'notEquals':
      return text !== query;
    default:
      return text === query;
  }
}

/** Tests a record against the complete part of a draft, including nested all/any groups. */
export function vdFilterMatches(
  group: VdFilterGroup,
  record: Readonly<Record<string, unknown>>,
  fields: readonly VdFilterField[],
): boolean {
  function test(item: Item): boolean {
    if (!('items' in item)) return matches(item, record[item.field]);
    return (
      !item.items.length || (item.match === 'all' ? item.items.every(test) : item.items.some(test))
    );
  }
  return test(vdFilterComplete(group, fields));
}

export function changeField(
  row: VdFilterCondition,
  previous: VdFilterField | undefined,
  field: VdFilterField,
): VdFilterCondition {
  if (previous?.type !== field.type || !validOperator(field, row.operator))
    return { ...row, field: field.id, operator: operators[field.type][0], value: null };
  const value =
    field.type === 'choice' && Array.isArray(row.value)
      ? row.value.filter((v) => hasOption(field, v))
      : row.value;
  return { ...row, field: field.id, value: unary(row.operator) ? null : value };
}
export function changeOperator(
  row: VdFilterCondition,
  operator: VdFilterOperator,
): VdFilterCondition {
  const keep =
    !unary(operator) &&
    !unary(row.operator) &&
    (operator === 'between') === (row.operator === 'between');
  return { ...row, operator, value: keep ? row.value : null };
}
export function add(group: VdFilterGroup, item: Item): VdFilterGroup {
  return { ...group, items: [...group.items, item] };
}
export function update(group: VdFilterGroup, item: Item): VdFilterGroup {
  return { ...group, items: group.items.map((old) => (old.id === item.id ? item : old)) };
}
export function remove(group: VdFilterGroup, id: string): VdFilterGroup {
  return { ...group, items: group.items.filter((item) => item.id !== id) };
}
