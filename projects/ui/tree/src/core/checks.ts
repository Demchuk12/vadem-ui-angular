import type { VdTreeNode } from './tree';

export function treeChecks(nodes: readonly VdTreeNode[], checked: ReadonlySet<string>) {
  const children = new Map<string, VdTreeNode[]>();
  for (const node of nodes) {
    if (node.parent === null) continue;
    const siblings = children.get(node.parent) ?? [];
    siblings.push(node);
    children.set(node.parent, siblings);
  }

  const leaves = new Map<string, string[]>();
  const resolve = (node: VdTreeNode): string[] => {
    const cached = leaves.get(node.key);
    if (cached) return cached;
    const group = children.get(node.key);
    const keys = group ? group.flatMap(resolve) : node.disabled ? [] : [node.key];
    leaves.set(node.key, keys);
    return keys;
  };
  const normalized = new Set(checked);
  for (const node of nodes) {
    const keys = resolve(node);
    if (children.has(node.key) && normalized.delete(node.key)) {
      for (const key of keys) normalized.add(key);
    }
  }

  function state(key: string): boolean | 'mixed' {
    const keys = leaves.get(key);
    if (!keys?.length) return normalized.has(key);
    const count = keys.filter((k) => normalized.has(k)).length;
    return count === keys.length || (count > 0 && 'mixed');
  }

  function toggle(key: string): ReadonlySet<string> {
    const keys = leaves.get(key);
    if (!keys?.length) return checked;
    const next = new Set(normalized);
    const clear = state(key) === true;
    for (const leaf of keys) {
      if (clear) next.delete(leaf);
      else next.add(leaf);
    }
    return next;
  }

  return { normalized, state, toggle };
}
