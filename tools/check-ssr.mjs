// Render the built library in Node: every example must render without errors.
// Usage: npm run build:ui && npm run check:ssr
import assert from 'node:assert/strict';
import { renderExample } from './ssr-render.mjs';
import { EXAMPLES } from './ssr-examples.mjs';

const failures = [];
let current = '';
const report = (error) => failures.push(`${current}: ${error?.stack ?? error}`);
const consoleError = console.error;
// An error outside the render promise leaves it pending, so stop here.
const abort = (error) => {
  report(error);
  consoleError(failures.join('\n\n'));
  process.exit(1);
};
process.on('uncaughtException', abort);
process.on('unhandledRejection', abort);
console.error = (...args) => report(args.map((arg) => arg?.stack ?? String(arg)).join(' '));

for (const example of EXAMPLES) {
  const [names, , expected] = example;
  current = names.join(', ');
  try {
    const html = await renderExample(example);
    assert.match(html, expected instanceof RegExp ? expected : new RegExp(expected));
  } catch (error) {
    report(error);
  }
}
await new Promise((done) => setTimeout(done, 100));

if (failures.length) {
  consoleError(failures.join('\n\n'));
  process.exit(1);
}
console.log(`Server rendering verified: ${EXAMPLES.length} examples.`);
process.exit(0);
