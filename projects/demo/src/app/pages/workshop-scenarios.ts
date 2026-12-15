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
    label: 'Доступ і налаштування',
    first: 'form-error-summary',
    description: 'Введення даних, доступ до команди та параметри робочого простору.',
    category: 'Forms',
  },
  {
    label: 'Файли та вкладення',
    first: 'upload-list',
    description: 'Завантаження, перегляд і керування файлами проєкту.',
    paths: ['dropzone', 'upload-list', 'file-preview', 'file-size'],
  },
  {
    label: 'Планування роботи',
    first: 'schedule',
    description: 'Дати зустрічей, графік команди та порядок виконання завдань.',
    paths: ['calendar', 'date-range-picker', 'time-input', 'schedule', 'kanban', 'reorder-list'],
  },
  {
    label: 'Дії та зворотний зв’язок',
    first: 'toolbar',
    description: 'Команди, підтвердження, підказки й сповіщення після дій.',
    category: 'Actions & overlays',
  },
  {
    label: 'Навігація робочим простором',
    first: 'navigation-list',
    description: 'Перехід між розділами, перегляд довгих списків і складних панелей.',
    category: 'Navigation & layout',
  },
  {
    label: 'Звіти й стан роботи',
    first: 'table',
    description: 'Дані, показники, фільтри та повідомлення про стан.',
    category: 'Data & status',
  },
  {
    label: 'Ігрова сесія',
    first: 'board',
    description: 'Вибір завдань, відповідь гравця та підрахунок результатів.',
    category: 'Task interfaces',
  },
  {
    label: 'Оформлення продукту',
    first: 'typography',
    description: 'Кольори, типографіка, рух, іконки й локалізація інтерфейсу.',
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
      title: 'Заявка на доступ',
      task: 'Заповніть заявку на доступ до виробничих звітів.',
    },
    'upload-list': {
      title: 'Вкладення проєкту',
      task: 'Додайте чи видаліть вкладення, або повторіть завантаження. Надсилання імітується.',
    },
    schedule: {
      title: 'Календар команди',
      task: 'Перегляньте зустрічі та завдання або додайте подію у вільний час.',
    },
    toolbar: {
      title: 'Дії з документом',
      task: 'Відредагуйте документ, скопіюйте його або змініть рівень захисту.',
    },
    'navigation-list': {
      title: 'Робочі розділи',
      task: 'Перейдіть до проєктів, учасників або архіву.',
    },
    table: {
      title: 'Реєстр рахунків',
      task: 'Знайдіть рахунок за клієнтом чи номером і перевірте його статус.',
    },
    board: {
      title: 'Табло раунду',
      task: 'Оберіть завдання за категорією та кількістю балів.',
    },
    typography: {
      title: 'Сторінка релізу',
      task: 'Перегляньте, як заголовок, метадані та основний текст читаються в публікації.',
    },
  };

export function workshopProductStory(path: string | undefined) {
  return path ? productStories[path] : undefined;
}
