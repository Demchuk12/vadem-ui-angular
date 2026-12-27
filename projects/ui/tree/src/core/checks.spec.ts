import { describe, expect, it } from 'vitest';
import { treeChecks } from './checks';

const nodes = [
  ['root', null],
  ['a', 'root'],
  ['branch', 'root'],
  ['b', 'branch'],
  ['locked', 'branch'],
  ['other', null],
].map(([key, parent]) => ({ key: key!, parent, disabled: key === 'locked', expanded: false }));

describe('tree checks', () => {
  it.each([
    [[], false, 'root', ['a', 'b']],
    [['a'], 'mixed', 'root', ['a', 'b']],
    [['a', 'b', 'unknown', 'locked'], true, 'root', ['unknown', 'locked']],
    [['branch', 'unknown'], 'mixed', 'other', ['unknown', 'b', 'other']],
    [['root'], true, 'branch', ['a']],
    [['locked'], false, 'locked', ['locked']],
  ] as const)(
    'resolves %j and toggles without mutating the source',
    (initial, state, key, result) => {
      const source = new Set(initial);
      const checks = treeChecks(nodes, source);
      expect(checks.state('root')).toBe(state);
      expect(checks.toggle(key)).toEqual(new Set(result));
      expect([...source]).toEqual(initial);
    },
  );

  it.each([
    [nodes.slice(0, 3), ['branch']],
    [nodes, ['b']],
    [nodes.filter((n) => n.key !== 'b'), []],
  ] as const)('resolves a lazy key against the mounted hierarchy %#', (mounted, expected) => {
    expect(treeChecks(mounted, new Set(['branch'])).normalized).toEqual(new Set(expected));
  });
});
