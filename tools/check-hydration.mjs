import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, posix } from 'node:path';
import { chromium } from '@playwright/test';
import { renderExample } from './ssr-render.mjs';
import { EXAMPLES } from './ssr-examples.mjs';

const imports = {};
const roots = ['tools/ssr-examples.mjs'];
for (const name of [
  '@angular/compiler',
  '@angular/core',
  '@angular/common',
  '@angular/forms',
  '@angular/platform-browser',
  'rxjs',
  'tslib',
  '@vadem/ui',
]) {
  const root = name === '@vadem/ui' ? 'dist/ui' : `node_modules/${name}`;
  roots.push(root + '/');
  const manifest = JSON.parse(readFileSync(`${root}/package.json`, 'utf8'));
  for (const [key, entry] of Object.entries(manifest.exports)) {
    const target = entry.es2015 ?? entry.module?.default ?? entry.default;
    if (target && /\.m?js$/.test(target))
      imports[name + key.slice(1)] = posix.join('/', root, target);
  }
}

const pages = new Map();
for (const [index, example] of EXAMPLES.entries()) {
  const html = await renderExample(example, true);
  assert(html.includes('ngh='), `${example[0]}: missing server hydration metadata`);
  pages.set(
    '/' + index,
    html
      .replace(
        '</head>',
        `
    <link rel="icon" href="data:,">
    <link rel="stylesheet" href="/dist/ui/styles/index.css">
    <script type="importmap">${JSON.stringify({ imports })}</script></head>`,
      )
      .replace(
        '</body>',
        `<script type="module">
      import '@angular/compiler';
      import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
      import { provideZonelessChangeDetection } from '@angular/core';
      import { EXAMPLES, exampleApp } from '/tools/ssr-examples.mjs';
      const root = document.querySelector('app-root');
      const marked = [...root.querySelectorAll('*')];
      const App = await exampleApp(EXAMPLES[${index}]);
      const app = await bootstrapApplication(App, {
        providers: [provideZonelessChangeDetection(), provideClientHydration()]
      });
      await app.whenStable();
      window.result = {
        hydrated: ngDevMode.hydratedComponents,
        skipped: ngDevMode.componentsSkippedHydration,
        removed: marked.filter(el => !root.contains(el)).map(el => el.outerHTML.slice(0, 100))
      };
    </script></body>`,
      ),
  );
}

const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (pages.has(path)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end(pages.get(path));
  }
  let file = path.slice(1);
  if (file.startsWith('node_modules/rxjs/') && !extname(file)) file += '.js';
  if (roots.some((root) => file.startsWith(root))) {
    try {
      const data = readFileSync(file);
      res.setHeader(
        'Content-Type',
        { '.css': 'text/css', '.woff2': 'font/woff2' }[extname(file)] ?? 'text/javascript',
      );
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.end(data);
    } catch {}
  }
  res.writeHead(404).end();
});

const browser = await chromium.launch();
try {
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const context = await browser.newContext();
  const queue = EXAMPLES.entries();
  const failures = [];
  async function worker() {
    for (const [index, [names]] of queue) {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (msg) => {
        if (msg.type() === 'error' || (msg.type() === 'warning' && /NG0\d+/.test(msg.text())))
          errors.push(msg.text());
      });
      try {
        await page.goto(`http://127.0.0.1:${server.address().port}/${index}`);
        await page.waitForFunction(() => window.result, null, { timeout: 10000 });
        const { hydrated, skipped, removed } = await page.evaluate(() => window.result);
        assert(hydrated > 0, 'No components hydrated');
        assert.equal(skipped, 0, 'Skipped hydration');
        assert.deepEqual(removed, []);
      } catch (error) {
        errors.push(error.message);
      } finally {
        await page.close();
      }
      if (errors.length) failures.push(names.join(', ') + ': ' + errors.join('\n'));
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  if (failures.length) throw new Error(failures.join('\n\n'));
  console.log(`Hydration verified: ${EXAMPLES.length} examples.`);
} finally {
  server.close();
  await browser.close();
}
