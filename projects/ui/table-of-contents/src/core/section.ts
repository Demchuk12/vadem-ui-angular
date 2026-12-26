export function currentSection(
  headings: readonly { id: string; top: number }[],
  line: number,
  atEnd: boolean,
): string | null {
  const current = atEnd
    ? headings.at(-1)
    : headings.reduce((last, heading) => (heading.top <= line ? heading : last), headings[0]);
  return current?.id ?? null;
}

export function scrollPort(element: Element): Element {
  const doc = element.ownerDocument;
  for (
    let parent = element.parentElement;
    parent && parent !== doc.body;
    parent = parent.parentElement
  ) {
    if (
      parent.scrollHeight > parent.clientHeight &&
      /auto|scroll|overlay/.test(doc.defaultView?.getComputedStyle(parent).overflowY ?? '')
    )
      return parent;
  }
  return doc.scrollingElement ?? doc.documentElement;
}
