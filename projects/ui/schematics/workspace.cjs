'use strict';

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

module.exports = { pickProject };
