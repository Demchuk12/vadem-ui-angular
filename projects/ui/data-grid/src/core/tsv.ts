export function serialize(rows: string[][]) {
  return rows
    .map((row) =>
      row
        .map((value) => (/["\t\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value))
        .join('\t'),
    )
    .join('\n');
}

export function parseTsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') value += ch;
      else if (text[i + 1] === '"') {
        value += '"';
        i++;
      } else quoted = false;
    } else if (ch === '"' && !value) quoted = true;
    else if (ch === '\t') {
      row.push(value);
      value = '';
    } else if (ch === '\r' || ch === '\n') {
      row.push(value);
      rows.push(row);
      row = [];
      value = '';
      if (ch === '\r' && text[i + 1] === '\n') i++;
    } else value += ch;
  }
  if (!rows.length || row.length || !/[\r\n]$/.test(text)) rows.push([...row, value]);
  return rows;
}
