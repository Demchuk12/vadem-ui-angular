import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';

const statuses = new Map();
for (const file of readdirSync('specs').filter((name) => name.endsWith('.md'))) {
  const body = readFileSync(`specs/${file}`, 'utf8');
  const status = /^# [^\n]+\n\s*Status: (stable|experimental) · Pattern: \S/.exec(body)?.[1];
  assert(status, `specs/${file}: missing or invalid status or pattern`);
  statuses.set(file.slice(0, -3), status);
}

const file = 'projects/site/src/app/copy.ts';
const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest);
const catalog = source.statements
  .filter(ts.isVariableStatement)
  .flatMap((statement) => statement.declarationList.declarations)
  .find((declaration) => declaration.name.text === 'CATALOG')?.initializer;
assert(catalog && ts.isObjectLiteralExpression(catalog), 'Missing CATALOG');
for (const group of catalog.properties) {
  for (const item of group.initializer.elements) {
    const property = (name) => item.properties.find((p) => p.name.text === name)?.initializer;
    const route = property('route')?.text;
    const status = statuses.get(route);
    if (!status) continue;
    const flag = property('experimental')?.kind ?? ts.SyntaxKind.FalseKeyword;
    assert.equal(
      flag,
      status === 'experimental' ? ts.SyntaxKind.TrueKeyword : ts.SyntaxKind.FalseKeyword,
      `CATALOG: ${route} must match specs/${route}.md (${status})`,
    );
  }
}
console.log(`Verified ${statuses.size} spec statuses and matching catalog entries.`);
