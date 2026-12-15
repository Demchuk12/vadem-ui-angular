/** All page copy. `uk` must satisfy the same shape as `en`, so no key can be left untranslated. */

import { VD_VERSION } from '@vadem/ui';

export type Lang = 'en' | 'uk';

const en = {
  htmlTitle: 'Vadem: accessible Angular components on native elements',
  skip: 'Skip to content',
  nav: {
    label: 'Site',
    components: 'Components',
    usage: 'Usage',
    roadmap: 'Roadmap',
    langSwitch: 'Українською',
    theme: { dark: 'Theme: dark', light: 'Theme: light' },
  },
  hero: {
    status: `Pre-release ${VD_VERSION}`,
    title: 'Components that stay native.',
    lead: 'Vadem is an Angular component library built on real buttons, inputs and dialogs, plain layered CSS, and an adjustable accent colour.',
    primary: 'Browse components',
    secondary: 'See the code',
  },
  specimen: {
    label: 'Live example built with Vadem components',
    title: 'Deploy settings',
    status: 'Ready',
    region: 'Region',
    regions: { eu: 'Europe', us: 'US East', asia: 'Asia' },
    previews: 'Preview deployments for every branch',
    deploy: 'Deploy',
    deploying: 'Deploying…',
    deployed: 'Deployed',
    deployedToast: 'Deployment queued',
    deployedToastDesc: 'Preview build is running for the selected region.',
    undo: 'Undo',
    cancel: 'Cancel',
    reset: 'Reset',
    hue: 'Accent hue',
    hueHint: 'Pick a preset or drag to tune --vd-hue-accent live.',
    presetsLabel: 'Accent presets',
    presets: {
      forest: 'Forest',
      teal: 'Teal',
      cobalt: 'Cobalt',
      amber: 'Amber',
      crimson: 'Crimson',
    },
  },
  palette: {
    label: 'Live Vadem token palette',
    surfaces: 'Slate surfaces',
    semantic: 'Semantic & accent',
  },
  showcase: {
    title: 'Real components, live on this page',
    lead: 'Switch tabs, filter options, open the native dialog or trigger a toast. Everything below uses the same tokens and accent hue you choose above.',
    tabsLabel: 'Component categories',
    tabs: {
      forms: 'Forms & choice',
      data: 'Data & charts',
      overlays: 'Overlays & feedback',
    },
    forms: {
      envLabel: 'Environment',
      envHint: 'On narrow viewports this opens as a bottom sheet.',
      envOptions: { prod: 'Production', staging: 'Staging', preview: 'Preview' },
      regionsLabel: 'Delivery cities',
      regionsPlaceholder: 'Filter cities…',
      regionsEmpty: 'No matching cities',
      regionsOptions: { kyiv: 'Kyiv', lviv: 'Lviv', odesa: 'Odesa', kharkiv: 'Kharkiv' },
      tagLabel: 'Release tag',
      tagPlaceholder: 'v0.10.0',
      tagHint: 'Native <input> with recessed well relief.',
    },
    data: {
      stats: [
        { label: 'p95 latency', value: '42 ms', delta: '−6 ms', caption: 'vs last 7 days' },
        { label: 'Uptime', value: '99.98%', delta: '+0.02%', caption: 'last 30 days' },
        { label: 'Deploys', value: '64', delta: '+8', caption: '98.4% green' },
      ],
      chartTitle: 'API requests',
      chartDesc: 'Thousands of requests · last 7 days',
      chartCategory: 'Day',
      chartSeries: 'Requests, k',
      chartDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      timelineLabel: 'Recent release steps',
      timeline: [
        {
          time: '14:20',
          title: 'Production build verified',
          desc: 'All 86 visual baselines and axe checks passed.',
          statusLabel: 'Done',
        },
        {
          time: '14:22',
          title: 'Static pages artifact published',
          desc: 'Site and 80 gallery routes deployed to GitHub Pages.',
          statusLabel: 'Current',
        },
        {
          time: 'Next',
          title: 'Framework-free core extraction',
          desc: 'Shared keyboard and selection primitives.',
          statusLabel: 'Planned',
        },
      ],
    },
    overlays: {
      dialogBtn: 'Open native dialog',
      dialogTitle: 'Publish release v0.10.0?',
      dialogDesc:
        'Built on <dialog>. Centered with damped-spring motion on desktop, swipeable bottom sheet on phones.',
      dialogBody:
        'Focus is trapped automatically, Escape closes it, and focus returns to the button that opened it.',
      dialogCancel: 'Cancel',
      dialogConfirm: 'Publish',
      toastBtn: 'Show Undo toast',
      toastTitle: 'Release archived',
      toastDesc: 'You can restore it immediately.',
      toastRestored: 'Release restored',
      popoverBtn: 'Token inspector',
      popoverTitle: 'Active tokens',
      popoverText: 'Anchored in the top layer with CSS Anchor Positioning.',
      tooltipBtn: 'Hover or focus me',
      tooltipText: 'Native popover="manual" tooltip with logical placement',
    },
  },
  principles: {
    title: 'What it is built on',
    items: [
      {
        claim: 'Native elements first',
        proof:
          'A Vadem button is a <button>, a dialog is a <dialog>, tooltips use the Popover API. Behaviour you would otherwise reimplement comes from the browser.',
      },
      {
        claim: 'Accessibility is a requirement',
        proof:
          'Every component follows a WAI-ARIA pattern, works from the keyboard, passes axe in both themes, and keeps its focus ring in forced-colors mode.',
      },
      {
        claim: 'Independent accents and surfaces',
        proof:
          'Set --vd-hue-accent for actions and focus and --vd-hue-neutral for surfaces. Dark and light work on the whole page or any themed subtree.',
      },
      {
        claim: 'CSS you can override',
        proof:
          'Styles are plain global CSS inside @layer vd. Any unlayered rule you write wins, without !important or deep selectors.',
      },
    ],
  },
  install: {
    title: 'Start in three lines',
    lead: 'Install the package, load the layered stylesheet once, and tune your brand hue with one CSS variable.',
    copy: 'Copy',
    copied: 'Copied',
    steps: {
      pkg: '1. Install package',
      styles: '2. Load styles & accent hue',
      locale: '3. Optional Ukrainian locale',
    },
  },
  usage: {
    title: 'Import a directive. Keep the element.',
    lead: 'Most components are attribute directives on native elements, so forms, routing and the DOM behave the way you expect.',
    codeLabel: 'Angular template',
    domLabel: 'Rendered DOM',
  },
  catalog: {
    title: 'Components',
    lead: 'Each one has a spec, keyboard tests and an axe check, in dark and light, LTR and RTL.',
    open: 'Open in the gallery',
    workshop: 'Open the Workshop',
    groups: {
      forms: 'Forms and input',
      choice: 'Selection',
      overlays: 'Overlays and feedback',
      navigation: 'Navigation and layout',
      data: 'Data display',
    },
  },
  roadmap: {
    title: 'Roadmap',
    steps: [
      {
        title: 'Angular',
        text: 'The component set, tokens, themes and demo screens.',
        state: 'Now',
      },
      {
        title: 'Framework-free core',
        text: 'Keyboard, selection and dialog logic as plain TypeScript.',
        state: 'Next',
      },
      {
        title: 'React, Vue, Svelte',
        text: 'Adapters with idiomatic APIs over the same CSS and core.',
        state: 'Later',
      },
    ],
  },
  footer: {
    made: 'Made in Ukraine by Vasyl Demchuk.',
    fonts: 'Manrope and JetBrains Mono under the OFL. Icons from Lucide (ISC).',
    gallery: 'Component gallery',
  },
};

export type Copy = typeof en;

const uk: Copy = {
  htmlTitle: 'Vadem: доступні Angular-компоненти на нативних елементах',
  skip: 'Перейти до вмісту',
  nav: {
    label: 'Сайт',
    components: 'Компоненти',
    usage: 'Використання',
    roadmap: 'План',
    langSwitch: 'English',
    theme: { dark: 'Тема: темна', light: 'Тема: світла' },
  },
  hero: {
    status: `Попередній випуск ${VD_VERSION}`,
    title: 'Компоненти, що лишаються нативними.',
    lead: 'Vadem — бібліотека компонентів для Angular на справжніх кнопках, полях і діалогах, зі звичайним CSS у шарах і налаштовуваним кольором акценту.',
    primary: 'Переглянути компоненти',
    secondary: 'Подивитися код',
  },
  specimen: {
    label: 'Живий приклад, зібраний з компонентів Vadem',
    title: 'Налаштування розгортання',
    status: 'Готово',
    region: 'Регіон',
    regions: { eu: 'Європа', us: 'США Схід', asia: 'Азія' },
    previews: 'Попередні розгортання для кожної гілки',
    deploy: 'Розгорнути',
    deploying: 'Розгортання…',
    deployed: 'Розгорнуто',
    deployedToast: 'Розгортання поставлено в чергу',
    deployedToastDesc: 'Попередня збірка виконується для обраного регіону.',
    undo: 'Повернути',
    cancel: 'Скасувати',
    reset: 'Скинути',
    hue: 'Відтінок акценту',
    hueHint: 'Оберіть пресет або потягніть повзунок --vd-hue-accent.',
    presetsLabel: 'Пресети акценту',
    presets: {
      forest: 'Ліс',
      teal: 'Морський',
      cobalt: 'Кобальт',
      amber: 'Бурштин',
      crimson: 'Кармін',
    },
  },
  palette: {
    label: 'Жива палітра токенів Vadem',
    surfaces: 'Поверхні slate',
    semantic: 'Семантика та акцент',
  },
  showcase: {
    title: 'Реальні компоненти — просто на цій сторінці',
    lead: 'Перемикайте вкладки, фільтруйте опції, відкривайте нативний діалог чи тост. Усе нижче працює на тих самих токенах і кольорі акценту, що ви обрали вище.',
    tabsLabel: 'Категорії компонентів',
    tabs: {
      forms: 'Форми та вибір',
      data: 'Дані та графіки',
      overlays: 'Оверлеї та відгук',
    },
    forms: {
      envLabel: 'Середовище',
      envHint: 'На вузьких екранах відкривається як нижній аркуш.',
      envOptions: { prod: 'Продакшн', staging: 'Стейджинг', preview: 'Прев’ю' },
      regionsLabel: 'Міста доставки',
      regionsPlaceholder: 'Знайти місто…',
      regionsEmpty: 'Міст не знайдено',
      regionsOptions: { kyiv: 'Київ', lviv: 'Львів', odesa: 'Одеса', kharkiv: 'Харків' },
      tagLabel: 'Тег релізу',
      tagPlaceholder: 'v0.10.0',
      tagHint: 'Нативний <input> із тактильною заглибленою поверхнею.',
    },
    data: {
      stats: [
        { label: 'Затримка p95', value: '42 мс', delta: '−6 мс', caption: 'проти 7 днів' },
        { label: 'Доступність', value: '99,98%', delta: '+0,02%', caption: 'за 30 днів' },
        { label: 'Розгортання', value: '64', delta: '+8', caption: '98,4% успішних' },
      ],
      chartTitle: 'Запити до API',
      chartDesc: 'Тисячі запитів · останні 7 днів',
      chartCategory: 'День',
      chartSeries: 'Запити, тис.',
      chartDays: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'],
      timelineLabel: 'Останні кроки релізу',
      timeline: [
        {
          time: '14:20',
          title: 'Збірку перевірено',
          desc: 'Усі 86 візуальних бейзлайнів і перевірки axe пройшли.',
          statusLabel: 'Готово',
        },
        {
          time: '14:22',
          title: 'Опубліковано сайт і галерею',
          desc: 'Візитівку та 80 маршрутів галереї розгорнуто на GitHub Pages.',
          statusLabel: 'Зараз',
        },
        {
          time: 'Далі',
          title: 'Виділення ядра без фреймворку',
          desc: 'Спільні примітиви клавіатури та вибору.',
          statusLabel: 'У плані',
        },
      ],
    },
    overlays: {
      dialogBtn: 'Відкрити нативний діалог',
      dialogTitle: 'Опублікувати реліз v0.10.0?',
      dialogDesc:
        'Нативний <dialog>. По центру з пружинною анімацією на десктопі, нижній аркуш зі свайпом на телефонах.',
      dialogBody:
        'Фокус утримується всередині автоматично, Escape закриває вікно й повертає фокус на кнопку.',
      dialogCancel: 'Скасувати',
      dialogConfirm: 'Опублікувати',
      toastBtn: 'Показати Undo-тост',
      toastTitle: 'Реліз архівовано',
      toastDesc: 'Дію можна миттєво скасувати.',
      toastRestored: 'Реліз відновлено',
      popoverBtn: 'Інспектор токенів',
      popoverTitle: 'Активні токени',
      popoverText: 'Позиціонується у top layer через CSS Anchor Positioning.',
      tooltipBtn: 'Наведіть або сфокусуйте',
      tooltipText: 'Нативний popover="manual" тултип із логічним позиціонуванням',
    },
  },
  principles: {
    title: 'На чому це побудовано',
    items: [
      {
        claim: 'Спершу нативні елементи',
        proof:
          'Кнопка Vadem — це <button>, діалог — <dialog>, підказки працюють на Popover API. Поведінку, яку довелося б писати самому, дає браузер.',
      },
      {
        claim: 'Доступність — це вимога',
        proof:
          'Кожен компонент іде за патерном WAI-ARIA, працює з клавіатури, проходить axe в обох темах і зберігає фокус у режимі forced-colors.',
      },
      {
        claim: 'Окремі кольори для акцентів і поверхонь',
        proof:
          'Задайте --vd-hue-accent для дій і фокуса, а --vd-hue-neutral для поверхонь. Світлу або темну тему можна вибрати для сторінки чи окремої області.',
      },
      {
        claim: 'CSS, який легко перевизначити',
        proof:
          'Стилі — звичайний глобальний CSS у @layer vd. Будь-яке ваше правило поза шаром перемагає без !important і глибоких селекторів.',
      },
    ],
  },
  install: {
    title: 'Старт за три рядки',
    lead: 'Встановіть пакет, підключіть глобальний CSS у шарах один раз і налаштуйте колір акценту однією CSS-змінною.',
    copy: 'Копіювати',
    copied: 'Скопійовано',
    steps: {
      pkg: '1. Встановіть пакет',
      styles: '2. Підключіть стилі та відтінок акценту',
      locale: '3. Опціональна українська локаль',
    },
  },
  usage: {
    title: 'Імпортуйте директиву. Елемент лишається.',
    lead: 'Більшість компонентів — це атрибутні директиви на нативних елементах, тож форми, маршрутизація й DOM поводяться так, як ви очікуєте.',
    codeLabel: 'Шаблон Angular',
    domLabel: 'Результат у DOM',
  },
  catalog: {
    title: 'Компоненти',
    lead: 'У кожного є специфікація, тести клавіатури й перевірка axe — у темній і світлій темах, LTR і RTL.',
    open: 'Відкрити в галереї',
    workshop: 'Відкрити Майстерню',
    groups: {
      forms: 'Форми та введення',
      choice: 'Вибір',
      overlays: 'Оверлеї та відгук',
      navigation: 'Навігація та макет',
      data: 'Відображення даних',
    },
  },
  roadmap: {
    title: 'План',
    steps: [
      { title: 'Angular', text: 'Набір компонентів, токени, теми й демо-екрани.', state: 'Зараз' },
      {
        title: 'Ядро без фреймворку',
        text: 'Логіка клавіатури, вибору й діалогів на чистому TypeScript.',
        state: 'Далі',
      },
      {
        title: 'React, Vue, Svelte',
        text: 'Адаптери з природними для кожного API поверх того самого CSS і ядра.',
        state: 'Згодом',
      },
    ],
  },
  footer: {
    made: 'Зроблено в Україні. Автор — Василь Демчук.',
    fonts: 'Manrope і JetBrains Mono за ліцензією OFL. Іконки Lucide (ISC).',
    gallery: 'Галерея компонентів',
  },
};

export const COPY: Record<Lang, Copy> = { en, uk };

/** Component names link to gallery routes; names are product names and stay untranslated. */
export const CATALOG: Record<keyof Copy['catalog']['groups'], { name: string; route: string }[]> = {
  forms: [
    { name: 'Button', route: 'button' },
    { name: 'Input', route: 'input' },
    { name: 'Search input', route: 'search-input' },
    { name: 'Password input', route: 'password-input' },
    { name: 'Number input', route: 'number-input' },
    { name: 'OTP input', route: 'otp-input' },
    { name: 'Time input', route: 'time-input' },
    { name: 'Tag input', route: 'tag-input' },
    { name: 'Editable text', route: 'editable-text' },
    { name: 'Color picker', route: 'color-picker' },
    { name: 'Date picker', route: 'calendar' },
    { name: 'Date range picker', route: 'date-range-picker' },
    { name: 'File upload', route: 'dropzone' },
    { name: 'Rating', route: 'rating' },
    { name: 'Character count', route: 'character-count' },
    { name: 'Form error summary', route: 'form-error-summary' },
  ],
  choice: [
    { name: 'Checkbox & Switch', route: 'choice' },
    { name: 'Radio', route: 'radio' },
    { name: 'Select', route: 'select' },
    { name: 'Multi-select', route: 'multi-select' },
    { name: 'Autocomplete', route: 'autocomplete' },
    { name: 'Segmented', route: 'segmented' },
    { name: 'Slider', route: 'slider' },
    { name: 'Range slider', route: 'range-slider' },
    { name: 'Active filters', route: 'active-filters' },
  ],
  overlays: [
    { name: 'Dialog', route: 'dialog' },
    { name: 'Alert dialog', route: 'alert-dialog' },
    { name: 'Popover', route: 'popover' },
    { name: 'Tooltip', route: 'tooltip' },
    { name: 'Menu', route: 'menu' },
    { name: 'Command palette', route: 'command' },
    { name: 'Toast', route: 'toast' },
    { name: 'Alert', route: 'alert' },
    { name: 'Copy button', route: 'copy-button' },
  ],
  navigation: [
    { name: 'Sidebar', route: 'sidebar' },
    { name: 'Navigation list', route: 'navigation-list' },
    { name: 'Tabs', route: 'tabs' },
    { name: 'Breadcrumbs', route: 'breadcrumbs' },
    { name: 'Pagination', route: 'pagination' },
    { name: 'Stepper', route: 'stepper' },
    { name: 'Toolbar', route: 'toolbar' },
    { name: 'Accordion', route: 'accordion' },
    { name: 'Splitter', route: 'splitter' },
    { name: 'Scroll area', route: 'scroll-area' },
    { name: 'Reorder list', route: 'reorder-list' },
  ],
  data: [
    { name: 'Table', route: 'table' },
    { name: 'Schedule', route: 'schedule' },
    { name: 'Kanban', route: 'kanban' },
    { name: 'Charts', route: 'chart' },
    { name: 'Stat', route: 'stat' },
    { name: 'Tree view', route: 'tree' },
    { name: 'Timeline', route: 'timeline' },
    { name: 'Description list', route: 'description-list' },
    { name: 'Badge & Card', route: 'card' },
    { name: 'Avatar', route: 'avatar' },
    { name: 'Progress & Meter', route: 'progress' },
    { name: 'Skeleton', route: 'skeleton' },
    { name: 'Empty state', route: 'empty-state' },
    { name: 'Upload list', route: 'upload-list' },
    { name: 'File preview', route: 'file-preview' },
    { name: 'File size', route: 'file-size' },
    { name: 'Relative time', route: 'relative-time' },
    { name: 'Text highlight', route: 'text-highlight' },
    { name: 'Expandable text', route: 'expandable-text' },
    { name: 'Kbd', route: 'kbd' },
    { name: 'Buzzer', route: 'buzzer' },
    { name: 'Board', route: 'board' },
    { name: 'Leaderboard', route: 'leaderboard' },
  ],
};
