// Validate the built or installed package, including the files actually copied into it.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const CSS_GZIP_LIMIT = 61_000;
const MODULE_GZIP_LIMIT = 16_000;
const TOTAL_MODULES_GZIP_LIMIT = 215_000;

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

function checkSize(label, data, limit) {
  const size = gzipSync(data).length;
  assert(size <= limit, `${label}: ${size} gzip bytes exceeds the limit of ${limit} bytes`);
}

function checkBudgets(packageDir) {
  const styles = join(packageDir, 'styles');
  const css = files(styles)
    .filter((file) => file.endsWith('.css'))
    .sort();
  checkSize(
    join(styles, '**/*.css'),
    Buffer.concat(css.map((file) => readFileSync(file))),
    CSS_GZIP_LIMIT,
  );

  const fesm = join(packageDir, 'fesm2022');
  const modules = readdirSync(fesm)
    .filter((file) => file.endsWith('.mjs'))
    .sort()
    .map((file) => {
      const path = join(fesm, file);
      const data = readFileSync(path);
      checkSize(path, data, MODULE_GZIP_LIMIT);
      return { file, data };
    })
    // Test helpers never reach an application's bundle.
    .filter(({ file }) => file !== 'vadem-ui-testing.mjs')
    .map(({ data }) => data);
  checkSize(join(fesm, '*.mjs'), Buffer.concat(modules), TOTAL_MODULES_GZIP_LIMIT);
}

export async function checkPackage(packageDir = join(root, 'dist/ui')) {
  const expected = json(join(root, 'projects/ui/package.json'));
  const manifest = json(join(packageDir, 'package.json'));
  assert.equal(manifest.name, expected.name);
  assert.equal(manifest.version, expected.version, 'Built manifest version is stale.');
  assert.deepEqual(manifest.peerDependencies, expected.peerDependencies);
  assert.deepEqual(manifest.repository, expected.repository);
  assert.deepEqual(manifest.publishConfig, expected.publishConfig);
  assert.equal(manifest.license, expected.license);
  const { VD_VERSION } = await import(
    pathToFileURL(join(packageDir, manifest.exports['.'].default))
  );
  assert.equal(VD_VERSION, manifest.version, 'VD_VERSION must match projects/ui/package.json.');

  const entries = readdirSync(join(root, 'projects/ui')).filter((entry) => {
    try {
      return statSync(join(root, 'projects/ui', entry, 'ng-package.json')).isFile();
    } catch {
      return false;
    }
  });
  for (const entry of entries) {
    const exported = manifest.exports[`./${entry}`];
    assert.ok(exported?.types && exported?.default, `Missing package export: ${entry}`);
    for (const target of [exported.types, exported.default]) {
      assert.ok(statSync(join(packageDir, target)).isFile(), `Missing export target: ${target}`);
    }
  }
  for (const directory of ['styles', 'fonts']) {
    for (const source of files(join(root, 'src', directory))) {
      if (source.endsWith('README.md')) continue;
      const target = join(packageDir, source.slice(join(root, 'src').length + 1));
      assert.deepEqual(
        readFileSync(target),
        readFileSync(source),
        `Missing/stale asset: ${target}`,
      );
    }
  }
  for (const [source, target] of [
    ['projects/ui/README.md', 'README.md'],
    ['LICENSE', 'LICENSE'],
    ['projects/ui/icon/LICENSE-lucide.txt', 'LICENSE-lucide.txt'],
  ]) {
    assert.deepEqual(readFileSync(join(packageDir, target)), readFileSync(join(root, source)));
  }
  assert.equal(manifest.exports['./styles.css'].default, './styles/index.css');
  assert.equal(manifest.schematics, './schematics/collection.json');
  assert(
    existsSync(join(packageDir, 'schematics/collection.json')),
    'Missing schematics/collection.json',
  );
  checkBudgets(packageDir);
  const { ngAdd } = createRequire(import.meta.url)(join(packageDir, 'schematics/ng-add/index.cjs'));
  const mem = new Map([
    [
      'angular.json',
      JSON.stringify({
        projects: {
          app: {
            projectType: 'application',
            architect: { build: { options: { styles: ['src/styles.css'] } } },
          },
        },
      }),
    ],
    ['src/styles.css', 'body { margin: 0; }\n'],
  ]);
  const tree = {
    exists: (p) => mem.has(p),
    read: (p) => Buffer.from(mem.get(p) ?? '', 'utf8'),
    overwrite: (p, c) => mem.set(p, c),
  };
  ngAdd({ accent: 'cobalt', locale: 'uk' })(tree, { logger: { info: () => {}, warn: () => {} } });
  const updatedWs = JSON.parse(mem.get('angular.json'));
  assert.deepEqual(updatedWs.projects.app.architect.build.options.styles, [
    '@vadem/ui/styles.css',
    'src/styles.css',
  ]);
  assert(mem.get('src/styles.css').includes('--vd-hue-accent: 252;'));
  console.log(
    `Package ${manifest.name}@${manifest.version}: ${entries.length} secondary exports, schematics and assets verified.`,
  );
  return manifest;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await checkPackage();
}
