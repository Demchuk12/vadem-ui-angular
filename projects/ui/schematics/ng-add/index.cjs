'use strict';

const ACCENT_HUES = {
  forest: 151,
  teal: 182,
  cobalt: 252,
  amber: 68,
  crimson: 19,
};

const STYLESHEET = '@vadem/ui/styles.css';

function pickProject(workspace, requested) {
  const projects = workspace.projects || {};
  if (requested && projects[requested]) return { name: requested, config: projects[requested] };
  if (workspace.defaultProject && projects[workspace.defaultProject]) {
    return { name: workspace.defaultProject, config: projects[workspace.defaultProject] };
  }
  const appEntry = Object.entries(projects).find(([, cfg]) => cfg.projectType === 'application');
  if (appEntry) return { name: appEntry[0], config: appEntry[1] };
  const first = Object.entries(projects)[0];
  return first ? { name: first[0], config: first[1] } : null;
}

/**
 * Angular CLI `ng add @vadem/ui` schematic.
 * Registers `@vadem/ui/styles.css` in angular.json and writes the chosen `--vd-hue-accent`.
 */
function ngAdd(options = {}) {
  return (tree, context) => {
    const logger = context?.logger;
    const accent = options.accent || 'forest';
    const hue = ACCENT_HUES[accent] ?? ACCENT_HUES.forest;
    const locale = options.locale || 'uk';

    if (tree.exists('angular.json')) {
      const raw = tree.read('angular.json').toString('utf8');
      const workspace = JSON.parse(raw);
      const target = pickProject(workspace, options.project);

      if (target) {
        const buildOptions = target.config?.architect?.build?.options;
        if (buildOptions) {
          const styles = Array.isArray(buildOptions.styles) ? buildOptions.styles : [];
          if (!styles.includes(STYLESHEET)) {
            buildOptions.styles = [STYLESHEET, ...styles];
            tree.overwrite('angular.json', JSON.stringify(workspace, null, 2) + '\n');
            logger?.info(`Added ${STYLESHEET} to project "${target.name}" in angular.json.`);
          }

          const userStyle = styles.find((s) => typeof s === 'string' && !s.startsWith('@vadem/'));
          if (userStyle && tree.exists(userStyle) && hue !== ACCENT_HUES.forest) {
            const css = tree.read(userStyle).toString('utf8');
            if (!css.includes('--vd-hue-accent')) {
              const snippet = `:root {\n  --vd-hue-accent: ${hue};\n}\n\n`;
              tree.overwrite(userStyle, snippet + css);
              logger?.info(`Configured --vd-hue-accent: ${hue} (${accent}) in ${userStyle}.`);
            }
          }
        }
      }
    } else {
      logger?.warn('angular.json not found — import "@vadem/ui/styles.css" in your global styles.');
    }

    if (locale === 'uk') {
      logger?.info(
        'Tip: enable Ukrainian component labels with provideVdLocale(VD_LOCALE_UK) in app.config.ts.',
      );
    }
    return tree;
  };
}

module.exports = { ngAdd, ACCENT_HUES, STYLESHEET };
