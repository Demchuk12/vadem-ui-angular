import '@angular/compiler';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { provideZonelessChangeDetection } from '@angular/core';
import { exampleApp } from './ssr-examples.mjs';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';

const dist = resolve(import.meta.dirname, '../dist/ui');
const { exports: entries } = JSON.parse(readFileSync(resolve(dist, 'package.json'), 'utf8'));

registerHooks({
  resolve(specifier, context, next) {
    if (!specifier.startsWith('@vadem/ui')) return next(specifier, context);
    const entry = entries[specifier.replace('@vadem/ui', '.')];
    assert(entry?.default, `${specifier} is not exported`);
    return { url: pathToFileURL(resolve(dist, entry.default)).href, shortCircuit: true };
  },
});

export async function renderExample(example, hydrate = false) {
  const App = await exampleApp(example);
  const providers = [provideZonelessChangeDetection(), provideServerRendering()];
  if (hydrate) providers.push(provideClientHydration());
  return renderApplication((context) => bootstrapApplication(App, { providers }, context), {
    document: '<html><body><app-root></app-root></body></html>',
    url: 'http://localhost/',
    allowedHosts: ['localhost'],
  });
}
