import { Routes } from '@angular/router';
import { provideVdLocale, vdLocaleUk } from '@vadem/ui/locale';

export interface DemoNavItem {
  path: string;
  label: string;
}

export interface DemoNavGroup {
  label: string;
  items: DemoNavItem[];
}

export const NAV: DemoNavGroup[] = [
  { label: 'Gallery', items: [{ path: 'workshop', label: 'Workshop' }] },
  {
    label: 'Foundations',
    items: [
      { path: 'colors', label: 'Color' },
      { path: 'typography', label: 'Typography' },
      { path: 'space', label: 'Space & shape' },
      { path: 'elevation', label: 'Elevation' },
      { path: 'motion', label: 'Motion' },
      { path: 'icons', label: 'Icons' },
      { path: 'locale', label: 'Localization' },
    ],
  },
  {
    label: 'Forms',
    items: [
      { path: 'input', label: 'Input' },
      { path: 'input-mask', label: 'Input mask' },
      { path: 'password-input', label: 'Password input' },
      { path: 'search-input', label: 'Search input' },
      { path: 'otp-input', label: 'OTP input' },
      { path: 'number-input', label: 'Number input' },
      { path: 'amount-input', label: 'Amount input' },
      { path: 'tag-input', label: 'Tag input' },
      { path: 'time-input', label: 'Time input' },
      { path: 'calendar', label: 'Date picker' },
      { path: 'date-time-input', label: 'Date time input' },
      { path: 'month-picker', label: 'Month picker' },
      { path: 'date-range-picker', label: 'Date range picker' },
      { path: 'select', label: 'Select' },
      { path: 'autocomplete', label: 'Autocomplete' },
      { path: 'multi-select', label: 'Multi-select' },
      { path: 'tree-select', label: 'Tree select' },
      { path: 'filter-builder', label: 'Filter builder' },
      { path: 'choice', label: 'Checkbox & Switch' },
      { path: 'radio', label: 'Radio & Fieldset' },
      { path: 'rating', label: 'Rating' },
      { path: 'color-picker', label: 'Color picker' },
      { path: 'slider', label: 'Slider' },
      { path: 'range-slider', label: 'Range slider' },
      { path: 'editable-text', label: 'Editable text' },
      { path: 'form-error-summary', label: 'Form error summary' },
      { path: 'character-count', label: 'Character count' },
      { path: 'dropzone', label: 'File upload' },
      { path: 'upload-list', label: 'File upload list' },
    ],
  },
  {
    label: 'Actions & overlays',
    items: [
      { path: 'button', label: 'Button' },
      { path: 'copy-button', label: 'Copy button' },
      { path: 'toolbar', label: 'Toolbar' },
      { path: 'menu', label: 'Menu' },
      { path: 'command', label: 'Command palette' },
      { path: 'dialog', label: 'Dialog' },
      { path: 'alert-dialog', label: 'Alert dialog' },
      { path: 'hover-card', label: 'Hover card' },
      { path: 'popover', label: 'Popover' },
      { path: 'tooltip', label: 'Tooltip' },
      { path: 'toast', label: 'Toast' },
      { path: 'alert', label: 'Alert' },
    ],
  },
  {
    label: 'Navigation & layout',
    items: [
      { path: 'tabs', label: 'Tabs' },
      { path: 'segmented', label: 'Segmented' },
      { path: 'stepper', label: 'Stepper' },
      { path: 'breadcrumbs', label: 'Breadcrumbs' },
      { path: 'item-list', label: 'Item list' },
      { path: 'notification-list', label: 'Notification list' },
      { path: 'page-header', label: 'Page header' },
      { path: 'tab-bar', label: 'Tab bar' },
      { path: 'table-of-contents', label: 'Table of contents' },
      { path: 'navigation-list', label: 'Navigation list' },
      { path: 'sidebar', label: 'Sidebar' },
      { path: 'pagination', label: 'Pagination' },
      { path: 'tree', label: 'Tree view' },
      { path: 'accordion', label: 'Accordion' },
      { path: 'splitter', label: 'Splitter' },
      { path: 'scroll-area', label: 'Scroll area' },
      { path: 'expandable-text', label: 'Expandable text' },
    ],
  },
  {
    label: 'Data & status',
    items: [
      { path: 'card', label: 'Badge & Card' },
      { path: 'table', label: 'Table' },
      { path: 'table-columns', label: 'Table columns' },
      { path: 'data-grid', label: 'Data grid' },
      { path: 'virtual', label: 'Virtual' },
      { path: 'description-list', label: 'Description list' },
      { path: 'chart', label: 'Charts' },
      { path: 'stat', label: 'Stat' },
      { path: 'avatar', label: 'Avatar' },
      { path: 'progress', label: 'Progress & Meter' },
      { path: 'skeleton', label: 'Skeleton' },
      { path: 'empty-state', label: 'Empty state' },
      { path: 'timeline', label: 'Timeline' },
      { path: 'gallery', label: 'Gallery' },
      { path: 'file-preview', label: 'File preview' },
      { path: 'file-size', label: 'File size' },
      { path: 'relative-time', label: 'Relative time' },
      { path: 'text-highlight', label: 'Text highlight' },
      { path: 'kbd', label: 'Kbd' },
      { path: 'active-filters', label: 'Active filters' },
    ],
  },
  {
    label: 'Task interfaces',
    items: [
      { path: 'board', label: 'Board' },
      { path: 'kanban', label: 'Kanban' },
      { path: 'schedule', label: 'Schedule' },
      { path: 'reorder-list', label: 'Reorder list' },
      { path: 'buzzer', label: 'Buzzer' },
      { path: 'leaderboard', label: 'Leaderboard' },
    ],
  },
  {
    label: 'Screens',
    items: [
      { path: 'screens/dashboard', label: 'Dashboard' },
      { path: 'screens/members', label: 'Members' },
      { path: 'screens/settings', label: 'Settings' },
      { path: 'screens/login', label: 'Login' },
    ],
  },
];

const galleryRoutes: Routes = [
  {
    path: 'text-highlight',
    title: 'Text highlight · Vadem',
    loadComponent: () => import('./pages/text-highlight'),
  },
  {
    path: 'character-count',
    title: 'Character count · Vadem',
    loadComponent: () => import('./pages/character-count'),
  },
  {
    path: 'form-error-summary',
    title: 'Form error summary · Vadem',
    loadComponent: () => import('./pages/form-error-summary'),
  },
  {
    path: 'editable-text',
    title: 'Editable text · Vadem',
    loadComponent: () => import('./pages/editable-text'),
  },
  {
    path: 'chart',
    title: 'Charts · Vadem',
    loadComponent: () => import('./pages/chart'),
  },
  {
    path: 'buzzer',
    title: 'Buzzer · Vadem',
    loadComponent: () => import('./pages/buzzer'),
  },
  {
    path: 'board',
    title: 'Board · Vadem',
    loadComponent: () => import('./pages/board'),
  },
  {
    path: 'leaderboard',
    title: 'Leaderboard · Vadem',
    loadComponent: () => import('./pages/leaderboard'),
  },
  {
    path: 'stat',
    title: 'Stat · Vadem',
    loadComponent: () => import('./pages/stat'),
  },
  {
    path: 'search-input',
    title: 'Search input · Vadem',
    loadComponent: () => import('./pages/search-input'),
  },
  {
    path: 'locale',
    title: 'Localization · Vadem',
    loadComponent: () => import('./pages/locale'),
  },
  {
    path: 'kbd',
    title: 'Kbd · Vadem',
    loadComponent: () => import('./pages/kbd'),
  },
  {
    path: 'sidebar',
    title: 'Sidebar · Vadem',
    loadComponent: () => import('./pages/sidebar'),
  },
  {
    path: 'item-list',
    title: 'Item list · Vadem',
    loadComponent: () => import('./pages/item-list'),
  },
  {
    path: 'page-header',
    title: 'Page header · Vadem',
    loadComponent: () => import('./pages/page-header'),
  },
  {
    path: 'tab-bar',
    title: 'Tab bar · Vadem',
    loadComponent: () => import('./pages/tab-bar'),
  },
  {
    path: 'navigation-list',
    title: 'Navigation list · Vadem',
    loadComponent: () => import('./pages/navigation-list'),
  },
  {
    path: 'autocomplete',
    title: 'Autocomplete · Vadem',
    loadComponent: () => import('./pages/autocomplete'),
  },
  {
    path: 'description-list',
    title: 'Description list · Vadem',
    loadComponent: () => import('./pages/description-list'),
  },
  {
    path: 'copy-button',
    title: 'Copy button · Vadem',
    loadComponent: () => import('./pages/copy-button'),
  },
  { path: 'skeleton', title: 'Skeleton · Vadem', loadComponent: () => import('./pages/skeleton') },
  {
    path: 'date-time-input',
    title: 'Date time input · Vadem',
    loadComponent: () => import('./pages/date-time-input'),
  },
  {
    path: 'month-picker',
    title: 'Month picker · Vadem',
    loadComponent: () => import('./pages/month-picker'),
  },
  {
    path: 'date-range-picker',
    title: 'Date range picker · Vadem',
    loadComponent: () => import('./pages/date-range-picker'),
  },
  {
    path: 'color-picker',
    title: 'Color picker · Vadem',
    loadComponent: () => import('./pages/color-picker'),
  },
  { path: 'rating', title: 'Rating · Vadem', loadComponent: () => import('./pages/rating') },
  { path: '', pathMatch: 'full', redirectTo: 'workshop' },
  { path: 'workshop', title: 'Workshop · Vadem', loadComponent: () => import('./pages/workshop') },
  { path: 'colors', title: 'Color · Vadem', loadComponent: () => import('./pages/colors') },
  {
    path: 'typography',
    title: 'Typography · Vadem',
    loadComponent: () => import('./pages/typography'),
  },
  {
    path: 'password-input',
    title: 'Password input · Vadem',
    loadComponent: () => import('./pages/password-input'),
  },
  {
    path: 'otp-input',
    title: 'OTP input · Vadem',
    loadComponent: () => import('./pages/otp-input'),
  },
  {
    path: 'scroll-area',
    title: 'Scroll area · Vadem',
    loadComponent: () => import('./pages/scroll-area'),
  },
  {
    path: 'time-input',
    title: 'Time input · Vadem',
    loadComponent: () => import('./pages/time-input'),
  },
  { path: 'splitter', title: 'Splitter · Vadem', loadComponent: () => import('./pages/splitter') },
  { path: 'space', title: 'Space & shape · Vadem', loadComponent: () => import('./pages/space') },
  {
    path: 'elevation',
    title: 'Elevation · Vadem',
    loadComponent: () => import('./pages/elevation'),
  },
  { path: 'motion', title: 'Motion · Vadem', loadComponent: () => import('./pages/motion') },
  { path: 'icons', title: 'Icons · Vadem', loadComponent: () => import('./pages/icons') },
  { path: 'button', title: 'Button · Vadem', loadComponent: () => import('./pages/button') },
  { path: 'input', title: 'Input · Vadem', loadComponent: () => import('./pages/input') },
  {
    path: 'amount-input',
    title: 'Amount input · Vadem',
    loadComponent: () => import('./pages/amount-input'),
  },
  {
    path: 'number-input',
    title: 'Number input · Vadem',
    loadComponent: () => import('./pages/number-input'),
  },
  {
    path: 'tag-input',
    title: 'Tag input · Vadem',
    loadComponent: () => import('./pages/tag-input'),
  },
  {
    path: 'choice',
    title: 'Checkbox & Switch · Vadem',
    loadComponent: () => import('./pages/choice'),
  },
  { path: 'card', title: 'Badge & Card · Vadem', loadComponent: () => import('./pages/card') },
  { path: 'tabs', title: 'Tabs · Vadem', loadComponent: () => import('./pages/tabs') },
  { path: 'dialog', title: 'Dialog · Vadem', loadComponent: () => import('./pages/dialog') },
  { path: 'tooltip', title: 'Tooltip · Vadem', loadComponent: () => import('./pages/tooltip') },
  { path: 'toast', title: 'Toast · Vadem', loadComponent: () => import('./pages/toast') },
  { path: 'select', title: 'Select · Vadem', loadComponent: () => import('./pages/select') },
  {
    path: 'filter-builder',
    title: 'Filter builder · Vadem',
    loadComponent: () => import('./pages/filter-builder'),
  },
  {
    path: 'tree-select',
    title: 'Tree select · Vadem',
    loadComponent: () => import('./pages/tree-select'),
  },
  {
    path: 'multi-select',
    title: 'Multi-select · Vadem',
    loadComponent: () => import('./pages/multi-select'),
  },
  { path: 'stepper', title: 'Stepper · Vadem', loadComponent: () => import('./pages/stepper') },
  {
    path: 'command',
    title: 'Command palette · Vadem',
    loadComponent: () => import('./pages/command'),
  },
  { path: 'timeline', title: 'Timeline · Vadem', loadComponent: () => import('./pages/timeline') },
  { path: 'tree', title: 'Tree view · Vadem', loadComponent: () => import('./pages/tree') },
  { path: 'toolbar', title: 'Toolbar · Vadem', loadComponent: () => import('./pages/toolbar') },
  { path: 'menu', title: 'Menu · Vadem', loadComponent: () => import('./pages/menu') },
  {
    path: 'segmented',
    title: 'Segmented · Vadem',
    loadComponent: () => import('./pages/segmented'),
  },
  { path: 'alert', title: 'Alert · Vadem', loadComponent: () => import('./pages/alert') },
  { path: 'avatar', title: 'Avatar · Vadem', loadComponent: () => import('./pages/avatar') },
  { path: 'table', title: 'Table · Vadem', loadComponent: () => import('./pages/table') },
  {
    path: 'table-columns',
    title: 'Table columns · Vadem',
    loadComponent: () => import('./pages/table-columns'),
  },
  {
    path: 'data-grid',
    title: 'Data grid · Vadem',
    loadComponent: () => import('./pages/data-grid'),
  },
  { path: 'virtual', title: 'Virtual · Vadem', loadComponent: () => import('./pages/virtual') },
  {
    path: 'progress',
    title: 'Progress & Meter · Vadem',
    loadComponent: () => import('./pages/progress'),
  },
  {
    path: 'screens/login',
    title: 'Вхід · Vadem Cloud',
    providers: [provideVdLocale(vdLocaleUk)],
    loadComponent: () => import('./screens/login'),
  },
  {
    path: 'screens',
    providers: [provideVdLocale(vdLocaleUk)],
    loadComponent: () => import('./screens/app-frame').then((m) => m.AppFrame),
    children: [
      {
        path: 'dashboard',
        title: 'Огляд · Vadem Cloud',
        loadComponent: () => import('./screens/dashboard'),
      },
      {
        path: 'members',
        title: 'Учасники · Vadem Cloud',
        loadComponent: () => import('./screens/members'),
      },
      {
        path: 'settings',
        title: 'Налаштування · Vadem Cloud',
        loadComponent: () => import('./screens/settings'),
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  {
    path: 'pagination',
    title: 'Pagination · Vadem',
    loadComponent: () => import('./pages/pagination'),
  },
  {
    path: 'empty-state',
    title: 'Empty state · Vadem',
    loadComponent: () => import('./pages/empty-state'),
  },
  { path: 'radio', title: 'Radio · Vadem', loadComponent: () => import('./pages/radio') },
  {
    path: 'range-slider',
    title: 'Range slider · Vadem',
    loadComponent: () => import('./pages/range-slider'),
  },
  { path: 'slider', title: 'Slider · Vadem', loadComponent: () => import('./pages/slider') },
  {
    path: 'upload-list',
    title: 'File upload list · Vadem',
    loadComponent: () => import('./pages/upload-list'),
  },
  {
    path: 'dropzone',
    title: 'File upload · Vadem',
    loadComponent: () => import('./pages/dropzone'),
  },
  {
    path: 'breadcrumbs',
    title: 'Breadcrumbs · Vadem',
    loadComponent: () => import('./pages/breadcrumbs'),
  },
  {
    path: 'accordion',
    title: 'Accordion · Vadem',
    loadComponent: () => import('./pages/accordion'),
  },
  { path: 'popover', title: 'Popover · Vadem', loadComponent: () => import('./pages/popover') },
  {
    path: 'calendar',
    title: 'Date picker · Vadem',
    loadComponent: () => import('./pages/calendar'),
  },
  {
    path: 'file-preview',
    title: 'File preview · Vadem',
    loadComponent: () => import('./pages/file-preview'),
  },
  {
    path: 'alert-dialog',
    title: 'Alert dialog · Vadem',
    loadComponent: () => import('./pages/alert-dialog'),
  },
  {
    path: 'expandable-text',
    title: 'Expandable text · Vadem',
    loadComponent: () => import('./pages/expandable-text'),
  },
  {
    path: 'schedule',
    title: 'Schedule · Vadem',
    loadComponent: () => import('./pages/schedule'),
  },
  {
    path: 'kanban',
    title: 'Kanban · Vadem',
    loadComponent: () => import('./pages/kanban'),
  },
  {
    path: 'reorder-list',
    title: 'Reorder list · Vadem',
    loadComponent: () => import('./pages/reorder-list'),
  },

  {
    path: 'file-size',
    title: 'File size · Vadem',
    loadComponent: () => import('./pages/file-size'),
  },
  {
    path: 'relative-time',
    title: 'Relative time · Vadem',
    loadComponent: () => import('./pages/relative-time'),
  },
  {
    path: 'active-filters',
    title: 'Active filters · Vadem',
    loadComponent: () => import('./pages/active-filters'),
  },
  {
    path: 'hover-card',
    title: 'Hover card · Vadem',
    loadComponent: () => import('./pages/hover-card'),
  },
  {
    path: 'table-of-contents',
    title: 'Table of contents · Vadem',
    loadComponent: () => import('./pages/table-of-contents'),
  },
  { path: 'gallery', title: 'Gallery · Vadem', loadComponent: () => import('./pages/gallery') },
  {
    path: 'input-mask',
    title: 'Input mask · Vadem',
    loadComponent: () => import('./pages/input-mask'),
  },
  {
    path: 'notification-list',
    title: 'Notification list · Vadem',
    loadComponent: () => import('./pages/notification-list'),
  },
  { path: '**', redirectTo: 'colors' },
];

// The catalog and the standalone pages share the same lazy loaders.
const workshopExamplePaths = new Set(
  NAV.flatMap(({ items }) => items.map(({ path }) => path)).filter(
    (path) => path !== 'workshop' && !path.startsWith('screens/'),
  ),
);

export const routes: Routes = galleryRoutes.map((route) =>
  route.path === 'workshop'
    ? {
        ...route,
        children: galleryRoutes.filter(({ path }) => path && workshopExamplePaths.has(path)),
      }
    : route,
);
