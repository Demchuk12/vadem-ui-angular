// Validate the built @vadem/ui:screen schematic from dist/ui using an in-memory tree.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packageDir = join(root, 'dist/ui');
const collectionPath = join(packageDir, 'schematics/collection.json');
const schemaPath = join(packageDir, 'schematics/screen/schema.json');
const factoryPath = join(packageDir, 'schematics/screen/index.cjs');

assert(existsSync(collectionPath), `Missing ${collectionPath}. Run "npm run build:ui" first.`);
assert(existsSync(schemaPath), `Missing ${schemaPath}.`);
assert(existsSync(factoryPath), `Missing ${factoryPath}.`);

const collection = JSON.parse(readFileSync(collectionPath, 'utf8'));
assert.equal(
  collection.schematics?.screen?.factory,
  './screen/index.cjs#screen',
  'collection.json must register the screen schematic factory.',
);
assert.equal(
  collection.schematics?.screen?.schema,
  './screen/schema.json',
  'collection.json must register the screen schematic schema.',
);

const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
assert.deepEqual(
  schema.properties?.type?.enum,
  ['list', 'record', 'form', 'sign-in'],
  'schema.json must list all four screen types.',
);

const { screen, SCREEN_TYPES } = createRequire(import.meta.url)(factoryPath);
assert.deepEqual(SCREEN_TYPES, ['list', 'record', 'form', 'sign-in']);

const PLACEHOLDER_RE = /__[A-Za-z]+__/;

function createTree(workspace, extraFiles = {}) {
  const files = new Map(Object.entries(extraFiles));
  if (workspace) {
    files.set('angular.json', JSON.stringify(workspace, null, 2));
  }
  const logs = [];
  const tree = {
    exists: (p) => files.has(p),
    read: (p) => (files.has(p) ? Buffer.from(files.get(p), 'utf8') : null),
    create: (p, content) => {
      if (files.has(p)) throw new Error(`Tree already contains "${p}".`);
      files.set(p, String(content));
    },
  };
  const context = {
    logger: {
      info: (message) => logs.push(String(message)),
      warn: (message) => logs.push(String(message)),
    },
  };
  return { tree, files, logs, context };
}

const defaultWorkspace = {
  projects: {
    web: {
      projectType: 'application',
      sourceRoot: 'src',
    },
  },
};

// 1. Run all four screen types and check generated files and placeholders.
const cases = [
  { name: 'orders', type: 'list', className: 'Orders' },
  { name: 'order-detail', type: 'record', className: 'OrderDetail' },
  { name: 'order-form', type: 'form', className: 'OrderForm' },
  { name: 'sign-in', type: 'sign-in', className: 'SignIn' },
];

for (const testCase of cases) {
  const { tree, files, logs, context } = createTree(defaultWorkspace);
  screen({ name: testCase.name, type: testCase.type })(tree, context);

  const dir = `src/app/${testCase.name}`;
  const expectedFiles = [
    `${dir}/${testCase.name}.ts`,
    `${dir}/${testCase.name}.html`,
    `${dir}/${testCase.name}.css`,
    `${dir}/${testCase.name}.spec.ts`,
  ];

  for (const filePath of expectedFiles) {
    assert(files.has(filePath), `[${testCase.type}] Expected generated file "${filePath}".`);
    const content = files.get(filePath);
    assert(content.trim().length > 0, `[${testCase.type}] File "${filePath}" is empty.`);
    const leftover = content.match(PLACEHOLDER_RE);
    assert.equal(
      leftover,
      null,
      `[${testCase.type}] Leftover placeholder "${leftover?.[0]}" in "${filePath}".`,
    );
  }

  const ts = files.get(`${dir}/${testCase.name}.ts`);
  assert(
    ts.includes(`selector: 'app-${testCase.name}'`),
    `[${testCase.type}] Expected default selector "app-${testCase.name}".`,
  );
  assert(
    ts.includes(`export class ${testCase.className}`),
    `[${testCase.type}] Expected class "${testCase.className}".`,
  );
  assert(
    ts.includes('ChangeDetectionStrategy.OnPush'),
    `[${testCase.type}] Component must use OnPush change detection.`,
  );

  const spec = files.get(`${dir}/${testCase.name}.spec.ts`);
  assert(
    spec.includes(`from '@vadem/ui/testing'`),
    `[${testCase.type}] Spec must use @vadem/ui/testing.`,
  );
  assert(
    spec.includes(`from './${testCase.name}'`),
    `[${testCase.type}] Spec must import ./${testCase.name}.`,
  );

  assert.equal(logs.length, 1, `[${testCase.type}] Expected exactly one logged route line.`);
  assert(
    logs[0].includes('loadComponent') && logs[0].includes(`m.${testCase.className}`),
    `[${testCase.type}] Logged route line must include lazy loadComponent: "${logs[0]}".`,
  );
}

// 2. Nested name with custom project prefix and custom path.
{
  const workspace = {
    projects: {
      admin: {
        projectType: 'application',
        sourceRoot: 'projects/admin/src',
        prefix: 'acme',
      },
    },
  };
  const { tree, files, logs, context } = createTree(workspace);
  screen({ name: 'admin/orders', type: 'list', project: 'admin' })(tree, context);

  const dir = 'projects/admin/src/app/admin/orders';
  for (const ext of ['ts', 'html', 'css', 'spec.ts']) {
    const filePath = `${dir}/orders.${ext}`;
    assert(files.has(filePath), `[nested] Expected generated file "${filePath}".`);
    assert.equal(
      files.get(filePath).match(PLACEHOLDER_RE),
      null,
      `[nested] Leftover placeholder in "${filePath}".`,
    );
  }
  const ts = files.get(`${dir}/orders.ts`);
  assert(ts.includes(`selector: 'acme-orders'`), '[nested] Expected project prefix "acme".');
  assert(ts.includes('export class Orders'), '[nested] Expected PascalCase class "Orders".');
  assert.equal(logs.length, 1, '[nested] Expected one route log line.');
  assert(
    logs[0].includes(`path: 'admin/orders'`) &&
      logs[0].includes(`import('./admin/orders/orders').then((m) => m.Orders)`),
    `[nested] Unexpected route log: "${logs[0]}".`,
  );
}

{
  const { tree, files, context } = createTree(defaultWorkspace);
  screen({ name: 'billing/invoices', type: 'record', path: 'src/features' })(tree, context);
  assert(
    files.has('src/features/billing/invoices/invoices.ts'),
    '[custom path] Expected generated file under custom path.',
  );
}

// 3. Existing file must throw an error naming the file before writing anything.
{
  const existingPath = 'src/app/orders/orders.html';
  const { tree, files, context } = createTree(defaultWorkspace, {
    [existingPath]: '<p>existing</p>\n',
  });
  assert.throws(
    () => screen({ name: 'orders', type: 'list' })(tree, context),
    (error) => {
      assert(error instanceof Error, 'Expected an Error instance.');
      assert(
        error.message.includes(existingPath),
        `Existing-file error must name "${existingPath}", got: ${error.message}`,
      );
      return true;
    },
  );
  assert.equal(files.get(existingPath), '<p>existing</p>\n', 'Existing file must not be modified.');
  assert.equal(
    files.has('src/app/orders/orders.ts'),
    false,
    'No sibling files may be written when an existing file blocks generation.',
  );
}

// 4. Invalid names must throw a clear error.
for (const badName of [
  '',
  '   ',
  '../escape',
  '/orders',
  'orders/',
  'admin//orders',
  '123',
  'bad name',
  'orders!',
  '-orders',
  'orders-',
]) {
  const { tree, context } = createTree(defaultWorkspace);
  assert.throws(
    () => screen({ name: badName, type: 'list' })(tree, context),
    /name/i,
    `Expected invalid name "${badName}" to throw.`,
  );
}

// 5. Invalid types must throw a clear error.
for (const badType of ['', undefined, 'dashboard', 'table']) {
  const { tree, context } = createTree(defaultWorkspace);
  assert.throws(
    () => screen({ name: 'orders', type: badType })(tree, context),
    /type/i,
    `Expected invalid type "${String(badType)}" to throw.`,
  );
}

// 6. An unknown project must not fall back to another one.
{
  const { tree, context } = createTree(defaultWorkspace);
  assert.throws(
    () => screen({ name: 'orders', type: 'list', project: 'wbe' })(tree, context),
    /Project "wbe" was not found/,
  );
}

console.log(
  `Screen schematic verified: ${cases.length} types, nested/custom paths, placeholders, and error cases.`,
);
