import type { DemoNavGroup, DemoNavItem } from '../app.routes';

interface Scenario {
  readonly label: string;
  readonly description: string;
  readonly first: string;
  readonly paths?: readonly string[];
  readonly category?: string;
}

const scenarios: readonly Scenario[] = [
  {
    label: 'Access and settings',
    first: 'form-error-summary',
    description: 'Data entry, team access and workspace settings.',
    category: 'Forms',
  },
  {
    label: 'Files and attachments',
    first: 'upload-list',
    description: 'Uploading, previewing and managing project files.',
    paths: ['dropzone', 'upload-list', 'file-preview', 'file-size'],
  },
  {
    label: 'Planning',
    first: 'schedule',
    description: 'Meeting dates, the team schedule and task order.',
    paths: ['calendar', 'date-range-picker', 'time-input', 'schedule', 'kanban', 'reorder-list'],
  },
  {
    label: 'Actions and feedback',
    first: 'toolbar',
    description: 'Commands, confirmations, hints and notifications.',
    category: 'Actions & overlays',
  },
  {
    label: 'Workspace navigation',
    first: 'navigation-list',
    description: 'Moving between sections, long lists and complex panels.',
    category: 'Navigation & layout',
  },
  {
    label: 'Reports and status',
    first: 'table',
    description: 'Data, metrics, filters and status messages.',
    category: 'Data & status',
  },
  {
    label: 'Game session',
    first: 'board',
    description: 'Choosing tasks, player answers and scoring.',
    category: 'Task interfaces',
  },
  {
    label: 'Product styling',
    first: 'typography',
    description: 'Color, typography, motion, icons and localization.',
    category: 'Foundations',
  },
];

// Use the existing example closest to a real task. Other states remain available in the inspector.
const preferredSections: Readonly<Record<string, string>> = {
  accordion: 'multi',
  avatar: 'group',
  button: 'live',
  card: 'states',
  choice: 'form',
  command: 'inline',
  dialog: 'drawers',
  skeleton: 'table-example',
  stat: 'stat-states',
  typography: 'hierarchy',
  radio: 'form',
};

export function workshopScenarioGroups(catalog: readonly DemoNavGroup[]) {
  const items = catalog.flatMap((group) => group.items);
  const assigned = new Set(scenarios.flatMap((scenario) => scenario.paths ?? []));
  return scenarios.map((scenario) => ({
    ...scenario,
    items: scenario.paths
      ? items.filter(({ path }) => scenario.paths?.includes(path))
      : (catalog.find(({ label }) => label === scenario.category)?.items ?? []).filter(
          ({ path }) => !assigned.has(path),
        ),
  }));
}

export function preferredWorkshopSection(item: DemoNavItem | undefined): string | undefined {
  return item ? preferredSections[item.path] : undefined;
}

const productStories: Readonly<Record<string, { readonly title: string; readonly task: string }>> =
  {
    'form-error-summary': {
      title: 'Access request',
      task: 'Fill in a request for access to production reports.',
    },
    'upload-list': {
      title: 'Project attachments',
      task: 'Add or remove attachments, or retry an upload. Uploads are simulated.',
    },
    schedule: {
      title: 'Team calendar',
      task: 'Look through meetings and tasks, or add an event in a free slot.',
    },
    toolbar: {
      title: 'Document actions',
      task: 'Edit the document, copy it or change its protection level.',
    },
    'navigation-list': {
      title: 'Workspace sections',
      task: 'Go to projects, members or the archive.',
    },
    table: {
      title: 'Invoice register',
      task: 'Find an invoice by client or number and check its status.',
    },
    board: {
      title: 'Round board',
      task: 'Pick a question by category and score.',
    },
    typography: {
      title: 'Release page',
      task: 'See how the title, metadata and body text read in a published article.',
    },
  };

export function workshopProductStory(path: string | undefined) {
  return path ? productStories[path] : undefined;
}
