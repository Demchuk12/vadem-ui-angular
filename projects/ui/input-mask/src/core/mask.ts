export interface Selection {
  value: string;
  start: number;
  end: number;
}

const slots = new Map([
  ['0', /\p{Nd}/u],
  ['a', /\p{L}/u],
  ['*', /[\p{L}\p{Nd}]/u],
]);

export function compileMask(pattern: string) {
  const fields: { prefix: string; accepts: RegExp }[] = [];
  let literal = '';
  const chars = pattern[Symbol.iterator]();
  for (const char of chars) {
    const accepts = slots.get(char);
    if (accepts) {
      fields.push({ prefix: literal, accepts });
      literal = '';
    } else literal += char === '\\' ? (chars.next().value ?? '\\') : char;
  }

  /**
   * Length of a country code typed without its other literals ("380671234567" for "+38 (000)...").
   * Counts only when the text holds exactly that many characters beyond the slots.
   */
  function bareCode(text: string): number {
    const first = fields[0];
    if (!first?.prefix || text.startsWith(first.prefix[0])) return 0;
    const accepted = (value: string) => [...value].filter((char) => first.accepts.test(char));
    const code = accepted(first.prefix).join('');
    const extra = accepted(text).length - fields.length;
    return code && text.startsWith(code) && extra === [...code].length ? code.length : 0;
  }

  function parse(text: string, offset = 0, formatted = true) {
    const raw: string[] = [];
    const ends: number[] = [];
    let index = formatted && offset === 0 ? bareCode(text) : 0;
    for (const field of fields.slice(offset)) {
      if (formatted) {
        for (const char of field.prefix) {
          if (!text.startsWith(char, index)) break;
          index += char.length;
        }
      }
      let found = false;
      while (index < text.length) {
        const char = String.fromCodePoint(text.codePointAt(index)!);
        index += char.length;
        if (field.accepts.test(char)) {
          raw.push(char);
          ends.push(index);
          found = true;
          break;
        }
      }
      if (!found) break;
    }
    return { raw, ends };
  }

  function render(raw: string[], position: number): Selection {
    let value = '',
      count = 0,
      caret = 0;
    for (const [i, char] of raw.entries()) {
      const field = fields[count];
      if (!field?.accepts.test(char)) continue;
      value += field.prefix + char;
      count++;
      if (count === fields.length) value += literal;
      if (i < position) caret = value.length;
    }
    return { value, start: caret, end: caret };
  }

  function edit(before: Selection, after: Selection, type: string) {
    const { value, start, end } = before;
    const { raw, ends } = parse(value);
    const left = ends.filter((n) => n <= start).length;
    const right = ends.filter((n) => n <= end).length;
    if (
      type.startsWith('delete') &&
      start === end &&
      /^deleteContent(Backward|Forward)$/.test(type)
    ) {
      const at = left - Number(type.endsWith('Backward'));
      if (at < 0 || at >= raw.length) return before;
      raw.splice(at, 1);
      return render(raw, at);
    }
    const suffix = value.slice(end);
    if (
      after.value.startsWith(value.slice(0, start)) &&
      after.value.endsWith(suffix) &&
      after.value.length >= start + suffix.length &&
      !type.startsWith('history')
    ) {
      const inserted = after.value.slice(start, after.value.length - suffix.length);
      const added = parse(inserted, left, inserted.length > 1).raw;
      if (inserted && !added.length && start === end) return before;
      raw.splice(left, right - left, ...added);
      return render(raw, left + added.length);
    }
    return normalize(after);
  }

  function normalize(selection: Selection) {
    const { raw, ends } = parse(selection.value);
    return render(raw, ends.filter((n) => n <= selection.start).length);
  }

  function complete(value: string) {
    const { raw } = parse(value);
    return raw.length === fields.length && render(raw, raw.length).value === value;
  }

  return { parse, edit, normalize, complete };
}

export function vdUnmask(value: string, mask: string): string {
  return compileMask(mask).parse(value).raw.join('');
}
