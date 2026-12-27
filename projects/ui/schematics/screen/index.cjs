'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { pickProject } = require('../workspace.cjs');

const SCREEN_TYPES = ['list', 'record', 'form', 'sign-in'];
const SEGMENT_RE = /^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/;
const COMPONENT_RE = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

function toKebab(segment) {
  return segment.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function toPascal(kebab) {
  return kebab
    .split('-')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('');
}

function parseName(raw) {
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new Error('Screen name is required (for example, "orders" or "admin/orders").');
  }
  const value = raw.trim();
  if (value.includes('\\') || value.startsWith('/') || value.endsWith('/')) {
    throw new Error(
      `Invalid screen name "${raw}". Use relative segments such as "orders" or "admin/orders".`,
    );
  }
  const parts = value.split('/');
  if (parts.some((part) => !SEGMENT_RE.test(part))) {
    throw new Error(
      `Invalid screen name "${raw}". Use letters, digits and hyphens separated by "/".`,
    );
  }
  const kebabParts = parts.map(toKebab);
  const name = kebabParts[kebabParts.length - 1];
  if (!COMPONENT_RE.test(name)) {
    throw new Error(
      `Invalid screen name "${raw}". The component name must start with a letter (for example, "orders").`,
    );
  }
  const folders = kebabParts.slice(0, -1);
  return {
    folders,
    name,
    className: toPascal(name),
    routePath: kebabParts.join('/'),
  };
}

function normalizePathOption(raw) {
  const value = String(raw).trim();
  if (!value) return null;
  if (value.includes('\\')) {
    throw new Error(`Invalid path "${raw}". Use forward slashes.`);
  }
  const trimmed = value.replace(/^\/+|\/+$/g, '');
  if (!trimmed) return null;
  const parts = trimmed.split('/');
  if (parts.some((part) => !part || part === '.' || part === '..')) {
    throw new Error(`Invalid path "${raw}". Relative path traversal is not allowed.`);
  }
  return parts.join('/');
}

function resolveProject(tree, requestedProject) {
  if (!tree.exists('angular.json')) {
    return { prefix: 'app', sourceRoot: 'src' };
  }
  const workspace = JSON.parse(tree.read('angular.json').toString('utf8'));
  if (requestedProject && !workspace.projects?.[requestedProject]) {
    throw new Error(`Project "${requestedProject}" was not found in angular.json.`);
  }
  const target = pickProject(workspace, requestedProject);
  const config = target?.config;
  const prefix = config?.prefix || 'app';
  const sourceRoot =
    config?.sourceRoot || (config?.root ? path.posix.join(config.root, 'src') : 'src');
  return { prefix, sourceRoot };
}

/**
 * Angular CLI `ng generate @vadem/ui:screen` schematic.
 * Writes a standalone starter screen into the application without adding library runtime helpers.
 */
function screen(options = {}) {
  return (tree, context) => {
    const parsed = parseName(options.name);
    const type = options.type;
    if (!type || !SCREEN_TYPES.includes(type)) {
      throw new Error(
        `Invalid screen type "${type ?? ''}". Expected one of: ${SCREEN_TYPES.join(', ')}.`,
      );
    }

    const { prefix, sourceRoot } = resolveProject(tree, options.project);
    const defaultAppPath = path.posix.join(sourceRoot, 'app');
    const customPath = options.path !== undefined ? normalizePathOption(options.path) : null;
    const basePath = customPath || defaultAppPath;
    const targetDir = path.posix.join(basePath, ...parsed.folders, parsed.name);
    const selector = `${prefix}-${parsed.name}`;

    const templateDir = path.join(__dirname, 'files', type);
    const templateFiles = fs
      .readdirSync(templateDir)
      .filter((entry) => entry.endsWith('.template'))
      .sort();

    const planned = templateFiles.map((templateFile) => {
      const targetName = templateFile
        .slice(0, -'.template'.length)
        .replaceAll('__name__', parsed.name);
      const targetPath = path.posix.join(targetDir, targetName);
      const raw = fs.readFileSync(path.join(templateDir, templateFile), 'utf8');
      const content = raw
        .replaceAll('__selector__', selector)
        .replaceAll('__Name__', parsed.className)
        .replaceAll('__name__', parsed.name);
      return { targetPath, content };
    });

    for (const file of planned) {
      if (tree.exists(file.targetPath)) {
        throw new Error(`File "${file.targetPath}" already exists. Refusing to overwrite.`);
      }
    }

    for (const file of planned) {
      tree.create(file.targetPath, file.content);
    }

    const relImport = path.posix.relative(defaultAppPath, path.posix.join(targetDir, parsed.name));
    const importPath = relImport.startsWith('.') ? relImport : `./${relImport}`;
    context?.logger?.info(
      `Add route: { path: '${parsed.routePath}', loadComponent: () => import('${importPath}').then((m) => m.${parsed.className}) }`,
    );

    return tree;
  };
}

module.exports = { screen, SCREEN_TYPES };
