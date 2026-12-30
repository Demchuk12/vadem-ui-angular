import {
  add,
  changeField,
  changeOperator,
  remove,
  update,
  vdFilterComplete,
  vdFilterMatches,
  type Item,
  type VdFilterCondition,
  type VdFilterField,
  type VdFilterGroup,
  type VdFilterOperator,
  type VdFilterValue,
} from './filter';

const fields: VdFilterField[] = [
  { id: 'city', label: 'City', type: 'text' },
  { id: 'cost', label: 'Cost', type: 'number' },
  { id: 'day', label: 'Day', type: 'date' },
  { id: 'paid', label: 'Paid', type: 'boolean' },
  {
    id: 'tag',
    label: 'Tag',
    type: 'choice',
    options: [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ],
  },
];
function row(
  field: string,
  operator: VdFilterOperator,
  value: VdFilterValue = null,
): VdFilterCondition {
  return { id: field, field, operator, value };
}
function group(...items: Item[]): VdFilterGroup {
  return { id: 'root', match: 'all', items };
}

describe('filter tree', () => {
  it('keeps zero, removes incomplete branches and never mutates the draft', () => {
    const zero = row('cost', 'equals', 0);
    const draft = group(
      zero,
      group(
        row('city', 'contains', ''),
        row('missing', 'isEmpty'),
        row('paid', 'on', '2026-12-01'),
        row('day', 'on', '2026-02-30'),
        row('tag', 'isAnyOf', ['gone']),
        row('cost', 'between', { from: 2, to: 1 }),
        row('day', 'between', { from: null, to: '2026-12-01' }),
      ),
    );
    const original = JSON.stringify(draft);
    expect(vdFilterComplete(draft, fields)).toEqual(group(zero));
    expect(JSON.stringify(draft)).toBe(original);
  });
  it('ignores empty branches in any groups and matches empty queries', () => {
    const any: VdFilterGroup = {
      ...group(group(row('city', 'contains')), row('paid', 'isTrue')),
      match: 'any',
    };
    expect(vdFilterMatches(any, { paid: false }, fields)).toBe(false);
    expect(
      vdFilterMatches(group(any, row('cost', 'less', 5)), { paid: true, cost: 6 }, fields),
    ).toBe(false);
    expect(vdFilterMatches({ ...any, items: [group()] }, {}, fields)).toBe(true);
  });
  it('joins the conditions of nested groups by all or any', () => {
    const cities: VdFilterGroup = {
      id: 'cities',
      match: 'any',
      items: [row('city', 'equals', 'Kyiv'), { ...row('city', 'equals', 'Lviv'), id: 'second' }],
    };
    const query = group(row('cost', 'greater', 10), cities);
    expect(vdFilterMatches(query, { city: 'Lviv', cost: 11 }, fields)).toBe(true);
    expect(vdFilterMatches(query, { city: 'Lviv', cost: 10 }, fields)).toBe(false);
    expect(vdFilterMatches(query, { city: 'Odesa', cost: 11 }, fields)).toBe(false);
  });
  it('normalizes text and apostrophes', () => {
    expect(
      vdFilterMatches(
        group(
          row('city', 'startsWith', "l'e"),
          row('city', 'contains', 'TE'),
          row('city', 'equals', "l'ete"),
        ),
        { city: 'L’Été' },
        fields,
      ),
    ).toBe(true);
  });
  it('handles missing and empty values independently of negation', () => {
    for (const value of [undefined, null, '', []]) {
      expect(
        vdFilterMatches(
          group(
            row('city', 'notContains', 'a'),
            row('city', 'notEquals', 'b'),
            row('city', 'isEmpty'),
            row('tag', 'isNoneOf', ['a']),
          ),
          { city: value, tag: value },
          fields,
        ),
      ).toBe(true);
      expect(vdFilterMatches(group(row('city', 'isNotEmpty')), { city: value }, fields)).toBe(
        false,
      );
    }
    expect(vdFilterMatches(group(row('paid', 'isFalse')), { paid: 0 }, fields)).toBe(false);
  });
  it('compares inclusive ranges and calendar days without converting offsets', () => {
    const query = group(
      row('day', 'between', { from: '2026-12-01', to: '2026-12-02' }),
      row('day', 'on', '2026-12-02'),
      row('day', 'before', '2026-12-03'),
      row('day', 'after', '2026-12-01'),
      row('cost', 'between', { from: 0, to: 5 }),
    );
    const record = { day: '2026-12-02T23:59:59-08:00', cost: 0 };
    expect(vdFilterMatches(query, record, fields)).toBe(true);
    expect(vdFilterMatches(query, { ...record, cost: 6 }, fields)).toBe(false);
    expect(vdFilterMatches(query, { ...record, day: '2026-11-30' }, fields)).toBe(false);
  });
  it('tests scalar and array choices for overlap', () => {
    for (const tag of ['a', ['b', 'a']]) {
      expect(vdFilterMatches(group(row('tag', 'isAnyOf', ['a'])), { tag }, fields)).toBe(true);
      expect(vdFilterMatches(group(row('tag', 'isNoneOf', ['a'])), { tag }, fields)).toBe(false);
    }
  });
  it('preserves compatible values and updates one sibling at a time', () => {
    const city = row('city', 'contains', 'Paris');
    const before = add(group(), city);
    const changed = changeOperator(city, 'equals');
    expect(changed.value).toBe('Paris');
    const after = update(before, changed);
    expect(remove(after, city.id)).toEqual(group());
    expect(before.items[0]).toBe(city);
    expect(after.items[0]).toBe(changed);
    expect(changeField(city, fields[0], fields[1])).toMatchObject({
      field: 'cost',
      operator: 'equals',
      value: null,
    });
    expect(changeOperator(row('cost', 'less', 4), 'between').value).toBeNull();
    expect(
      changeField(row('tag', 'isAnyOf', ['a', 'b']), fields[4], {
        ...fields[4],
        id: 'other',
        options: [{ value: 'b', label: 'B' }],
      }).value,
    ).toEqual(['b']);
  });
});
