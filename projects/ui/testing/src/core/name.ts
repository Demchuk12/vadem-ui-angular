const BLOCK_TAGS = new Set([
  'ADDRESS',
  'ARTICLE',
  'ASIDE',
  'BLOCKQUOTE',
  'BR',
  'CAPTION',
  'DD',
  'DIV',
  'DL',
  'DT',
  'FIELDSET',
  'FIGCAPTION',
  'FIGURE',
  'FOOTER',
  'FORM',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'HEADER',
  'HR',
  'KBD',
  'LEGEND',
  'LI',
  'MAIN',
  'NAV',
  'OL',
  'P',
  'PRE',
  'SECTION',
  'TABLE',
  'TD',
  'TH',
  'TR',
  'UL',
]);

export function normalizeText(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

export function ownerDoc(node: Node): Document | null {
  return node.nodeType === 9 ? (node as Document) : node.ownerDocument;
}

export function byId(context: Node, id: string): HTMLElement | null {
  if (!id) return null;
  const doc = ownerDoc(context);
  const direct = doc?.getElementById(id);
  if (direct) return direct;
  const root = context.getRootNode();
  if (root && 'querySelectorAll' in root) {
    for (const el of (root as ParentNode).querySelectorAll('[id]')) {
      if (el.id === id) return el as HTMLElement;
    }
  }
  return null;
}

export function textWithoutHidden(
  node: Node,
  options?: { skip?: (el: Element) => boolean },
): string {
  if (node.nodeType === 3) return node.nodeValue ?? '';
  if (node.nodeType !== 1) return '';
  const el = node as Element;
  if (el.getAttribute('aria-hidden') === 'true' || el.hasAttribute('hidden')) return '';
  if (options?.skip?.(el)) return '';

  let out = '';
  for (const child of el.childNodes) {
    out += textWithoutHidden(child, options);
  }
  return BLOCK_TAGS.has(el.tagName) ? ` ${out} ` : out;
}

function labelElementsFor(el: Element): HTMLLabelElement[] {
  const found = new Set<HTMLLabelElement>();
  const labels = (el as HTMLInputElement).labels;
  if (labels) {
    for (const label of labels) found.add(label);
  }
  if (el.id) {
    const root = el.getRootNode();
    if (root && 'querySelectorAll' in root) {
      for (const label of (root as ParentNode).querySelectorAll('label[for]')) {
        if (label.getAttribute('for') === el.id) found.add(label as HTMLLabelElement);
      }
    }
  }
  return [...found];
}

export function accessibleName(el: Element): string {
  const seen = new Set<Element>([el]);

  const labelledBy = el.getAttribute('aria-labelledby');
  if (labelledBy) {
    const parts = labelledBy
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => {
        const ref = byId(el, id);
        if (!ref || seen.has(ref)) return '';
        const refLabel = ref.getAttribute('aria-label');
        const text = normalizeText(textWithoutHidden(ref));
        return text || (refLabel ? normalizeText(refLabel) : '');
      })
      .filter(Boolean);
    if (parts.length > 0) return normalizeText(parts.join(' '));
  }

  const ariaLabel = el.getAttribute('aria-label');
  if (ariaLabel !== null) {
    const normalized = normalizeText(ariaLabel);
    if (normalized) return normalized;
  }

  const labels = labelElementsFor(el);
  if (labels.length > 0) {
    const parts = labels
      .map((label) => normalizeText(textWithoutHidden(label, { skip: (node) => node === el })))
      .filter(Boolean);
    if (parts.length > 0) return normalizeText(parts.join(' '));
  }

  if (el.tagName === 'TABLE') {
    const caption = (el as HTMLTableElement).caption;
    if (caption) {
      const captionText = normalizeText(textWithoutHidden(caption));
      if (captionText) return captionText;
    }
    return '';
  }

  if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') {
    return '';
  }

  return normalizeText(textWithoutHidden(el));
}

export function isHidden(el: Element): boolean {
  let cur: Element | null = el;
  while (cur) {
    if (
      cur.hasAttribute('hidden') ||
      cur.getAttribute('aria-hidden') === 'true' ||
      cur.hasAttribute('inert')
    ) {
      return true;
    }
    if (cur.tagName === 'DIALOG' && !cur.hasAttribute('open')) return true;
    cur = cur.parentElement;
  }
  return false;
}

export function isDisabled(el: Element): boolean {
  if (el.getAttribute('aria-disabled') === 'true') return true;
  if ('disabled' in el && Boolean((el as HTMLButtonElement).disabled)) return true;
  try {
    return el.matches(':disabled');
  } catch {
    return false;
  }
}

export function matchesName(actual: string, expected: string | RegExp): boolean {
  const normalized = normalizeText(actual);
  if (typeof expected === 'string') return normalized === normalizeText(expected);
  expected.lastIndex = 0;
  return expected.test(normalized);
}

export function formatMatcher(expected: string | RegExp): string {
  return typeof expected === 'string' ? JSON.stringify(normalizeText(expected)) : String(expected);
}

function formatCandidates(names: string[]): string {
  return names.length === 0 ? '(none)' : `[${names.map((n) => JSON.stringify(n)).join(', ')}]`;
}

export function findSingle<T extends Element>(
  kind: string,
  candidates: readonly T[],
  nameOf: (el: T) => string,
  expected?: string | RegExp,
): T {
  const names = candidates.map(nameOf);
  if (expected === undefined) {
    if (candidates.length === 0) {
      throw new Error(`No ${kind} found. Candidates: ${formatCandidates(names)}`);
    }
    if (candidates.length > 1) {
      throw new Error(
        `Multiple ${kind}s found (${candidates.length}). Candidates: ${formatCandidates(names)}`,
      );
    }
    return candidates[0];
  }

  const matches = candidates.filter((_, index) => matchesName(names[index], expected));
  if (matches.length === 0) {
    throw new Error(
      `No ${kind} matching ${formatMatcher(expected)} found. Candidates: ${formatCandidates(names)}`,
    );
  }
  if (matches.length > 1) {
    throw new Error(
      `Multiple ${kind}s matching ${formatMatcher(expected)} found (${matches.length}). Candidates: ${formatCandidates(names)}`,
    );
  }
  return matches[0];
}
