/**
 * Default user-facing strings of every component, grouped by component. Framework-agnostic:
 * adapters provide one of these objects; a component input always overrides its entry.
 */

export interface VdLocale {
  /** BCP 47 language tag, also used for plural rules. */
  code: string;
  dataGrid?: {
    invalid: string;
    required: string;
    copied: string;
    pasted: string;
    cleared: string;
    skipped: string;
    cells: (count: number) => string;
  };
  activeFilters: {
    label: string;
    clearText: string;
    emptyText: string;
    invalidText: string;
    removeLabel: (label: string, value: string) => string;
  };
  alert: { dismissLabel: string };
  alertDialog: {
    confirmLabel: string;
    cancelLabel: string;
    pendingText: string;
    errorText: string;
  };
  amountInput: {
    errorLabel: string;
    rangeLabel: (min: string | null, max: string | null) => string;
  };
  autocomplete: {
    label: string;
    loadingText: string;
    emptyText: string;
    resultsText: (count: number) => string;
  };
  breadcrumbs: { label: string };
  bulkBar: {
    label: string;
    selectionLabel: (count: number) => string;
    clearLabel: string;
  };
  calendar: { previousLabel: string; nextLabel: string };
  characterCount: {
    countText: (used: number, limit: number | null) => string;
    remainingText: (remaining: number) => string;
    overText: (excess: number) => string;
    limitText: string;
  };
  chart: {
    tableLabel: string;
    categoryLabel: string;
    /** Table header for highlighted ranges (line chart `ranges`). */
    rangeLabel: string;
    /** Spoken summary of a sparkline: values arrive already formatted. */
    trendSummary: (first: string, last: string, min: string, max: string) => string;
    /** Caption of the donut's centre total. */
    totalLabel: string;
    /** The donut slice that merges the smallest parts. */
    otherLabel: string;
    /** Table header for rows in a heatmap (optional, falls back to English). */
    rowLabel?: string;
    /** Table header for series names in a scatter chart (optional, falls back to English). */
    seriesLabel?: string;
    /** Table header for point labels in a scatter chart (optional, falls back to English). */
    pointLabel?: string;
    /** Default X coordinate label in a scatter chart (optional, falls back to English). */
    xLabel?: string;
    /** Default Y coordinate label in a scatter chart (optional, falls back to English). */
    yLabel?: string;
  };
  datePicker: { openLabel: string; dialogLabel: string; previousLabel: string; nextLabel: string };
  colorPicker: {
    placeholder: string;
    pickerLabel: string;
    hexLabel: string;
    paletteLabel: string;
    applyLabel: string;
    errorLabel: string;
  };
  command: { label: string; placeholder: string; emptyText: string; loadingText: string };
  contextMenu: { label: string };
  copyButton: {
    label: string;
    copyingLabel: string;
    copiedLabel: string;
    errorLabel: string;
    errorMessage: string;
  };
  dateTimeInput?: { groupLabel: string; dateLabel: string; timeLabel: string; errorLabel: string };
  monthPicker?: {
    monthLabel: string;
    yearLabel: string;
    previousYear: string;
    nextYear: string;
    previousPage: string;
    nextPage: string;
    /** Optional: a pack without it falls back to English. */
    clearLabel?: string;
  };
  dateRangePicker: {
    presetsLabel?: string;
    groupLabel: string;
    startLabel: string;
    endLabel: string;
    openLabel: string;
    pickerLabel: string;
    previousLabel: string;
    nextLabel: string;
    startInstruction: string;
    endInstruction: string;
    errorLabel: string;
  };
  editableText: {
    emptyText: string;
    editLabel: (label: string, value: string) => string;
    saveLabel: string;
    cancelLabel: string;
    savingText: string;
    savedText: string;
    saveErrorText: string;
    requiredText: string;
    tooLongText: (limit: number) => string;
  };
  fileSize: { unknownText: string };
  filePreview: {
    title: string;
    closeLabel: string;
    downloadLabel: string;
    loadingText: string;
    errorText: string;
    emptyText: string;
    unsupportedText: string;
    pdfText: string;
  };
  expandableText: { expandLabel: string; collapseLabel: string };
  formErrorSummary: { title: string; description: string };
  itemList: { unreadLabel: string };
  kanban: {
    columnMoveLabel?: (title: string) => string;
    earlierText?: string;
    laterText?: string;
    columnMovedText?: (title: string, action: string, position: number, total: number) => string;
    limitedCountText?: (count: number, limit: number) => string;
    fullText?: string;
    lockedText?: string;
    label: string;
    instructions: string;
    emptyText: string;
    invalidText: string;
    countText: (count: number) => string;
    moveLabel: (card: string) => string;
    upText: string;
    downText: string;
    moveToText: string;
    movedText: (card: string, column: string, position: number, total: number) => string;
    canceledText: (card: string) => string;
  };
  kbd: { thenLabel: string };
  tableOfContents?: { label: string };
  gallery?: {
    title: string;
    closeLabel: string;
    previousLabel: string;
    nextLabel: string;
    loadingText: string;
    errorText: string;
    positionText: (position: number, total: number) => string;
  };
  notificationList?: {
    title: string;
    unreadText: (count: number) => string;
    markAllReadLabel: string;
    markReadLabel: (title: string) => string;
    markUnreadLabel: (title: string) => string;
    emptyText: string;
    loadingText: string;
  };
  navigationList: { label: string };
  numberInput: { decreaseLabel: string; increaseLabel: string };
  pagination: {
    label: string;
    previousLabel: string;
    nextLabel: string;
    pageLabel: (page: number) => string;
  };
  passwordInput: { revealLabel: string };
  progressRing: { label: string };
  rangeSlider: { lowerLabel: string; upperLabel: string };
  rating: { starLabel: (value: number) => string };
  relativeTime: { justNowText: string; unknownText: string };
  table?: {
    sortText: (position: number, total: number, direction: 'ascending' | 'descending') => string;
    resizeLabel: (name: string) => string;
    toggleLabel: string;
  };
  reorderList: {
    label: string;
    instructions: string;
    upText: string;
    downText: string;
    emptyText: string;
    invalidText: string;
    movedText: (label: string, position: number, total: number) => string;
    canceledText: (label: string) => string;
  };
  schedule: {
    label: string;
    todayText: string;
    previousLabel: string;
    nextLabel: string;
    viewLabel: string;
    monthText: string;
    weekText: string;
    dayText: string;
    agendaText: string;
    allDayText: string;
    emptyText: string;
    invalidText: string;
    moreText: (count: number) => string;
    eventsText: (count: number) => string;
    changedText: (title: string, when: string) => string;
    canceledText: (title: string) => string;
    /** Column header and label for events without a known resource (optional, falls back to English). */
    unassignedText?: string;
  };
  searchInput: { clearLabel: string; loadingLabel: string };
  select: { emptyText: string; loadingText: string };
  multiSelect: {
    removeLabel: (label: string) => string;
    selectionLabel: (count: number) => string;
    selectAllText?: string;
    createLabel?: (text: string) => string;
    limitLabel?: (count: number) => string;
  };
  sidebar: { label: string; closeLabel: string };
  board: { playedLabel: string };
  stat: { increaseLabel: string; decreaseLabel: string; unchangedLabel: string };
  stepper: { label: string; completedLabel: string; errorLabel: string };
  tagInput: {
    addLabel: string;
    tagsLabel: string;
    removeLabel: (tag: string) => string;
    addedMessage: (tag: string) => string;
    removedMessage: (tag: string) => string;
    duplicateMessage: (tag: string) => string;
  };
  timeInput: { pickerLabel: string; hoursLabel: string; minutesLabel: string; emptyLabel: string };
  timeline: {
    label: string;
    statusLabel: Record<'neutral' | 'success' | 'warning' | 'danger' | 'info', string>;
  };
  toast: { label: string; closeLabel: string };
  toolbar: { label: string };
  tree: { label: string };
  filterBuilder?: {
    label: string;
    match: string;
    all: string;
    any: string;
    field: string;
    operator: string;
    value: string;
    from: string;
    to: string;
    addCondition: string;
    addGroup: string;
    empty: string;
    missing: string;
    group: string;
    condition: string;
    removeGroup: string;
    removeCondition: string;
    operators: {
      contains: string;
      notContains: string;
      equals: string;
      notEquals: string;
      startsWith: string;
      isEmpty: string;
      isNotEmpty: string;
      less: string;
      lessOrEqual: string;
      greater: string;
      greaterOrEqual: string;
      between: string;
      on: string;
      before: string;
      after: string;
      isTrue: string;
      isFalse: string;
      isAnyOf: string;
      isNoneOf: string;
    };
  };
  treeSelect?: { countText: (count: number) => string; clearLabel: string };
  uploadList: {
    label: string;
    labels: {
      status: Readonly<Record<'queued' | 'uploading' | 'success' | 'error' | 'canceled', string>>;
      cancel: string;
      retry: string;
      remove: string;
      empty: string;
    };
  };
}

/** Picks a plural form with the platform's CLDR rules ("one", "few", "many", "other"...). */
export function vdPlural(
  code: string,
  count: number,
  forms: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string },
): string {
  const rule = new Intl.PluralRules(code).select(count);
  return (forms[rule] ?? forms.other).replace('#', String(count));
}

export const vdLocaleEn: VdLocale = {
  code: 'en',
  dataGrid: {
    invalid: 'Enter a valid value.',
    required: 'A value is required.',
    copied: 'Copied',
    pasted: 'Pasted',
    cleared: 'Cleared',
    skipped: 'Skipped',
    cells: (count) => vdPlural('en', count, { one: '# cell', other: '# cells' }),
  },
  activeFilters: {
    label: 'Active filters',
    clearText: 'Clear all',
    emptyText: 'No filters applied.',
    invalidText: 'These filters could not be displayed.',
    removeLabel: (label, value) => `Remove ${label}: ${value}`,
  },
  alert: { dismissLabel: 'Dismiss' },
  alertDialog: {
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
    pendingText: 'Working… Please wait.',
    errorText: 'The action could not be completed. Try again or cancel.',
  },
  amountInput: {
    errorLabel: 'Enter an amount, such as 1,234.50.',
    rangeLabel: (min, max) =>
      min === null
        ? `At most ${max}.`
        : max === null
          ? `At least ${min}.`
          : `From ${min} to ${max}.`,
  },
  autocomplete: {
    label: 'Suggestions',
    loadingText: 'Loading suggestions…',
    emptyText: 'No suggestions. You can enter your own text.',
    resultsText: (count) =>
      vdPlural('en', count, {
        one: '# suggestion available.',
        other: '# suggestions available.',
      }),
  },
  breadcrumbs: { label: 'Breadcrumb' },
  bulkBar: {
    label: 'Bulk actions',
    selectionLabel: (count) => `${count} selected`,
    clearLabel: 'Clear selection',
  },
  calendar: { previousLabel: 'Previous month', nextLabel: 'Next month' },
  characterCount: {
    countText: (used, limit) =>
      limit === null
        ? vdPlural('en', used, { one: `${used} character`, other: `${used} characters` })
        : `${used} / ${limit}`,
    remainingText: (count) =>
      vdPlural('en', count, {
        one: `${count} character remaining.`,
        other: `${count} characters remaining.`,
      }),
    overText: (count) =>
      vdPlural('en', count, {
        one: `${count} character over the limit.`,
        other: `${count} characters over the limit.`,
      }),
    limitText: 'Character limit reached.',
  },
  chart: {
    tableLabel: 'Data table',
    categoryLabel: 'Category',
    rangeLabel: 'Range',
    trendSummary: (first, last, min, max) => `from ${first} to ${last}, low ${min}, high ${max}`,
    totalLabel: 'Total',
    otherLabel: 'Other',
    rowLabel: 'Row',
    seriesLabel: 'Series',
    pointLabel: 'Point',
    xLabel: 'X',
    yLabel: 'Y',
  },
  datePicker: {
    openLabel: 'Choose date',
    dialogLabel: 'Choose date',
    previousLabel: 'Previous month',
    nextLabel: 'Next month',
  },
  colorPicker: {
    placeholder: 'Choose color',
    pickerLabel: 'Choose color',
    hexLabel: 'HEX color',
    paletteLabel: 'Palette',
    applyLabel: 'Apply color',
    errorLabel: 'Enter a HEX color, such as #6D4BD3',
  },
  contextMenu: { label: 'Actions' },
  command: {
    label: 'Search commands',
    placeholder: 'Search commands…',
    emptyText: 'No commands found',
    loadingText: 'Loading commands…',
  },
  copyButton: {
    label: 'Copy',
    copyingLabel: 'Copying…',
    copiedLabel: 'Copied',
    errorLabel: 'Try again',
    errorMessage: 'Could not copy. Select the text and copy it manually.',
  },
  dateTimeInput: {
    groupLabel: 'Date and time',
    dateLabel: 'Date',
    timeLabel: 'Time',
    errorLabel: 'Enter a valid date and time',
  },
  monthPicker: {
    monthLabel: 'Choose month',
    yearLabel: 'Choose year',
    previousYear: 'Previous year',
    nextYear: 'Next year',
    previousPage: 'Previous 12 years',
    nextPage: 'Next 12 years',
    clearLabel: 'Clear',
  },
  dateRangePicker: {
    presetsLabel: 'Preset ranges',
    groupLabel: 'Date range',
    startLabel: 'Start date',
    endLabel: 'End date',
    openLabel: 'Choose date range',
    pickerLabel: 'Choose date range',
    previousLabel: 'Previous month',
    nextLabel: 'Next month',
    startInstruction: 'Choose the start date',
    endInstruction: 'Choose the end date',
    errorLabel: 'Enter a valid range, with the end on or after the start',
  },
  editableText: {
    emptyText: 'Add a value',
    editLabel: (label, value) => `Edit ${label}: ${value}`,
    saveLabel: 'Save',
    cancelLabel: 'Cancel',
    savingText: 'Saving…',
    savedText: 'Saved.',
    saveErrorText: 'Could not save. Your text is kept; try again.',
    requiredText: 'Enter a value.',
    tooLongText: (limit) => `Use at most ${limit} characters.`,
  },
  fileSize: { unknownText: 'Unknown size' },
  filePreview: {
    title: 'File preview',
    closeLabel: 'Close',
    downloadLabel: 'Download',
    loadingText: 'Loading preview…',
    errorText: 'The image could not be displayed. Download the file to open it.',
    emptyText: 'Choose a file to preview.',
    unsupportedText: 'Preview is not available for this file type. Download it to open it.',
    pdfText:
      'PDF preview depends on your browser. If it is unavailable, download the file to open it.',
  },
  expandableText: { expandLabel: 'Show more', collapseLabel: 'Show less' },
  formErrorSummary: {
    title: 'Check the form',
    description: 'Correct the following fields before continuing.',
  },
  itemList: { unreadLabel: 'Unread' },
  kanban: {
    columnMoveLabel: (title) => `Move column ${title}`,
    earlierText: 'Move earlier',
    laterText: 'Move later',
    columnMovedText: (title, action, position, total) =>
      `${title}: ${action}. Position ${position} of ${total}.`,
    limitedCountText: (count, limit) =>
      `${vdPlural('en', count, { one: '# card', other: '# cards' })} out of ${limit}`,
    fullText: 'Limit reached',
    lockedText: 'Locked',
    label: 'Board',
    instructions:
      'Each card has a Move menu to change its position or column. With a mouse, drag a card; Escape cancels dragging.',
    emptyText: 'No cards',
    invalidText: 'This board cannot be shown.',
    countText: (count) => vdPlural('en', count, { one: '# card', other: '# cards' }),
    moveLabel: (card) => `Move ${card}`,
    upText: 'Move up',
    downText: 'Move down',
    moveToText: 'Move to',
    movedText: (card, column, position, total) =>
      `${card} moved to ${column}. Position ${position} of ${total}.`,
    canceledText: (card) => `Move canceled: ${card}.`,
  },
  kbd: { thenLabel: 'then' },
  tableOfContents: { label: 'On this page' },
  gallery: {
    title: 'Image gallery',
    closeLabel: 'Close',
    previousLabel: 'Previous image',
    nextLabel: 'Next image',
    loadingText: 'Loading image…',
    errorText: 'Could not load the image.',
    positionText: (position, total) => `${position} of ${total}`,
  },
  notificationList: {
    title: 'Notifications',
    unreadText: (count) =>
      count === 0 ? 'No unread' : vdPlural('en', count, { one: '# unread', other: '# unread' }),
    markAllReadLabel: 'Mark all as read',
    markReadLabel: (title) => `Mark ${title} as read`,
    markUnreadLabel: (title) => `Mark ${title} as unread`,
    emptyText: 'No notifications.',
    loadingText: 'Loading notifications…',
  },
  navigationList: { label: 'Navigation' },
  numberInput: { decreaseLabel: 'Decrease value', increaseLabel: 'Increase value' },
  pagination: {
    label: 'Pagination',
    previousLabel: 'Previous page',
    nextLabel: 'Next page',
    pageLabel: (page) => `Page ${page}`,
  },
  passwordInput: { revealLabel: 'Show password' },
  progressRing: { label: 'Loading' },
  rangeSlider: { lowerLabel: 'Minimum', upperLabel: 'Maximum' },
  rating: {
    starLabel: (value) =>
      vdPlural('en', value, { one: '# out of 5 stars', other: '# out of 5 stars' }),
  },
  relativeTime: { justNowText: 'Just now', unknownText: 'Unknown time' },
  table: {
    sortText: (position, total, direction) =>
      vdPlural('en', total, { other: `Sort ${position} of #, ${direction}` }),
    resizeLabel: (name) => `Resize column ${name}`,
    toggleLabel: 'Toggle row details',
  },
  reorderList: {
    label: 'Item order',
    instructions:
      'Move items with Up and Down buttons or drag the handle. Escape cancels dragging.',
    upText: 'Up',
    downText: 'Down',
    emptyText: 'There are no items to reorder.',
    invalidText: 'This list cannot be reordered.',
    movedText: (label, position, total) => `${label}. Position ${position} of ${total}.`,
    canceledText: (label) => `Reordering canceled: ${label}.`,
  },
  schedule: {
    label: 'Schedule',
    todayText: 'Today',
    previousLabel: 'Previous period',
    nextLabel: 'Next period',
    viewLabel: 'View',
    monthText: 'Month',
    weekText: 'Week',
    dayText: 'Day',
    agendaText: 'Agenda',
    allDayText: 'All day',
    emptyText: 'No events in this period',
    invalidText: 'These events cannot be shown.',
    moreText: (count) => `+${count} more`,
    eventsText: (count) => vdPlural('en', count, { one: '# event', other: '# events' }),
    changedText: (title, when) => `${title} moved to ${when}.`,
    canceledText: (title) => `Change canceled: ${title}.`,
    unassignedText: 'Unassigned',
  },
  searchInput: { clearLabel: 'Clear search', loadingLabel: 'Searching' },
  select: { emptyText: 'No options', loadingText: 'Loading…' },
  multiSelect: {
    removeLabel: (label) => `Remove ${label}`,
    selectionLabel: (count) => `${count} selected`,
    selectAllText: 'Select all',
    createLabel: (text) => `Add “${text}”`,
    limitLabel: (count) =>
      vdPlural('en', count, {
        one: 'Limit reached: # option',
        other: 'Limit reached: # options',
      }),
  },
  sidebar: { label: 'Navigation', closeLabel: 'Close' },
  board: { playedLabel: 'Played' },
  stat: { increaseLabel: 'Increase', decreaseLabel: 'Decrease', unchangedLabel: 'No change' },
  stepper: { label: 'Steps', completedLabel: 'Completed', errorLabel: 'Needs attention' },
  tagInput: {
    addLabel: 'Add tag',
    tagsLabel: 'Tags',
    removeLabel: (tag) => `Remove ${tag}`,
    addedMessage: (tag) => `Added ${tag}.`,
    removedMessage: (tag) => `Removed ${tag}.`,
    duplicateMessage: (tag) => `${tag} is already added.`,
  },
  timeInput: {
    pickerLabel: 'Choose time',
    hoursLabel: 'Hours',
    minutesLabel: 'Minutes',
    emptyLabel: 'No available times',
  },
  timeline: {
    label: 'Activity timeline',
    statusLabel: {
      neutral: 'Event',
      success: 'Completed',
      warning: 'Attention required',
      danger: 'Error',
      info: 'Update',
    },
  },
  toast: { label: 'Notifications', closeLabel: 'Close' },
  toolbar: { label: 'Toolbar' },
  tree: { label: 'Tree' },
  filterBuilder: {
    label: 'Filters',
    match: 'Match',
    all: 'All conditions',
    any: 'Any condition',
    field: 'Field',
    operator: 'Operator',
    value: 'Value',
    from: 'From',
    to: 'To',
    addCondition: 'Add condition',
    addGroup: 'Add group',
    empty: 'Add a condition to narrow the results.',
    missing: 'This field is no longer available.',
    group: 'Group',
    condition: 'Condition',
    removeGroup: 'Remove group',
    removeCondition: 'Remove condition',
    operators: {
      contains: 'contains',
      notContains: 'does not contain',
      equals: 'equals',
      notEquals: 'does not equal',
      startsWith: 'starts with',
      isEmpty: 'is empty',
      isNotEmpty: 'is not empty',
      less: 'less than',
      lessOrEqual: 'at most',
      greater: 'greater than',
      greaterOrEqual: 'at least',
      between: 'between',
      on: 'on',
      before: 'before',
      after: 'after',
      isTrue: 'is true',
      isFalse: 'is false',
      isAnyOf: 'is any of',
      isNoneOf: 'is none of',
    },
  },
  treeSelect: {
    countText: (count) =>
      vdPlural('en', count, { one: '# item selected', other: '# items selected' }),
    clearLabel: 'Clear selection',
  },
  uploadList: {
    label: 'Uploads',
    labels: {
      status: {
        queued: 'Queued',
        uploading: 'Uploading',
        success: 'Uploaded',
        error: 'Upload failed',
        canceled: 'Canceled',
      },
      cancel: 'Cancel',
      retry: 'Retry',
      remove: 'Remove',
      empty: 'Choose files to start uploading.',
    },
  },
};

export const vdLocaleUk: VdLocale = {
  code: 'uk',
  dataGrid: {
    invalid: 'Введіть коректне значення.',
    required: 'Заповніть клітинку.',
    copied: 'Скопійовано',
    pasted: 'Вставлено',
    cleared: 'Очищено',
    skipped: 'Пропущено',
    cells: (count) =>
      vdPlural('uk', count, {
        one: '# клітинку',
        few: '# клітинки',
        many: '# клітинок',
        other: '# клітинки',
      }),
  },
  activeFilters: {
    label: 'Застосовані фільтри',
    clearText: 'Очистити всі',
    emptyText: 'Фільтри не застосовано.',
    invalidText: 'Не вдалося показати ці фільтри.',
    removeLabel: (label, value) => `Прибрати фільтр ${label}: ${value}`,
  },
  alert: { dismissLabel: 'Закрити повідомлення' },
  alertDialog: {
    confirmLabel: 'Підтвердити',
    cancelLabel: 'Скасувати',
    pendingText: 'Виконуємо дію… Зачекайте.',
    errorText: 'Не вдалося виконати дію. Спробуйте ще раз або скасуйте.',
  },
  amountInput: {
    errorLabel: 'Введіть суму, наприклад 1 234,50.',
    rangeLabel: (min, max) =>
      min === null
        ? `Не більше ніж ${max}.`
        : max === null
          ? `Не менше ніж ${min}.`
          : `Від ${min} до ${max}.`,
  },
  autocomplete: {
    label: 'Підказки',
    loadingText: 'Завантаження підказок…',
    emptyText: 'Підказок немає. Можна ввести власний текст.',
    resultsText: (count) =>
      vdPlural('uk', count, {
        one: 'Доступна # підказка.',
        few: 'Доступні # підказки.',
        other: 'Доступно # підказок.',
      }),
  },
  breadcrumbs: { label: 'Навігаційний ланцюжок' },
  bulkBar: {
    label: 'Масові дії',
    selectionLabel: (count) => `Обрано: ${count}`,
    clearLabel: 'Скасувати вибір',
  },
  calendar: { previousLabel: 'Попередній місяць', nextLabel: 'Наступний місяць' },
  characterCount: {
    countText: (used, limit) =>
      limit === null
        ? vdPlural('uk', used, {
            one: `${used} символ`,
            few: `${used} символи`,
            many: `${used} символів`,
            other: `${used} символу`,
          })
        : `${used} / ${limit}`,
    remainingText: (count) =>
      `Залишилось ${vdPlural('uk', count, { one: `${count} символ`, few: `${count} символи`, many: `${count} символів`, other: `${count} символу` })}.`,
    overText: (count) =>
      `Перевищення на ${vdPlural('uk', count, { one: `${count} символ`, few: `${count} символи`, many: `${count} символів`, other: `${count} символу` })}.`,
    limitText: 'Ліміт символів досягнуто.',
  },
  chart: {
    tableLabel: 'Таблиця даних',
    categoryLabel: 'Категорія',
    rangeLabel: 'Проміжок',
    trendSummary: (first, last, min, max) =>
      `від ${first} до ${last}, мінімум ${min}, максимум ${max}`,
    totalLabel: 'Разом',
    otherLabel: 'Інше',
    rowLabel: 'Рядок',
    seriesLabel: 'Ряд',
    pointLabel: 'Точка',
    xLabel: 'X',
    yLabel: 'Y',
  },
  datePicker: {
    openLabel: 'Обрати дату',
    dialogLabel: 'Обрати дату',
    previousLabel: 'Попередній місяць',
    nextLabel: 'Наступний місяць',
  },
  colorPicker: {
    placeholder: 'Оберіть колір',
    pickerLabel: 'Обрати колір',
    hexLabel: 'Колір HEX',
    paletteLabel: 'Палітра',
    applyLabel: 'Застосувати колір',
    errorLabel: 'Введіть колір у форматі HEX, наприклад #6D4BD3',
  },
  contextMenu: { label: 'Дії' },
  command: {
    label: 'Пошук команд',
    placeholder: 'Пошук команд…',
    emptyText: 'Команд не знайдено',
    loadingText: 'Завантаження команд…',
  },
  copyButton: {
    label: 'Копіювати',
    copyingLabel: 'Копіювання…',
    copiedLabel: 'Скопійовано',
    errorLabel: 'Спробувати ще раз',
    errorMessage: 'Не вдалося скопіювати. Виділіть текст і скопіюйте вручну.',
  },
  dateTimeInput: {
    groupLabel: 'Дата й час',
    dateLabel: 'Дата',
    timeLabel: 'Час',
    errorLabel: 'Введіть коректні дату й час',
  },
  monthPicker: {
    monthLabel: 'Оберіть місяць',
    yearLabel: 'Оберіть рік',
    previousYear: 'Попередній рік',
    nextYear: 'Наступний рік',
    previousPage: 'Попередні 12 років',
    nextPage: 'Наступні 12 років',
    clearLabel: 'Очистити',
  },
  dateRangePicker: {
    presetsLabel: 'Готові періоди',
    groupLabel: 'Діапазон дат',
    startLabel: 'Дата початку',
    endLabel: 'Дата завершення',
    openLabel: 'Обрати діапазон дат',
    pickerLabel: 'Обрати діапазон дат',
    previousLabel: 'Попередній місяць',
    nextLabel: 'Наступний місяць',
    startInstruction: 'Оберіть дату початку',
    endInstruction: 'Оберіть дату завершення',
    errorLabel: 'Введіть коректний діапазон: кінець не раніше за початок',
  },
  editableText: {
    emptyText: 'Додати значення',
    editLabel: (label, value) => `Редагувати ${label}: ${value}`,
    saveLabel: 'Зберегти',
    cancelLabel: 'Скасувати',
    savingText: 'Зберігаємо…',
    savedText: 'Збережено.',
    saveErrorText: 'Не вдалося зберегти. Текст збережено в полі; спробуйте ще раз.',
    requiredText: 'Введіть значення.',
    tooLongText: (limit) => `Використайте не більше ${limit} символів.`,
  },
  fileSize: { unknownText: 'Розмір невідомий' },
  filePreview: {
    title: 'Перегляд файлу',
    closeLabel: 'Закрити',
    downloadLabel: 'Завантажити',
    loadingText: 'Завантажуємо перегляд…',
    errorText: 'Не вдалося показати зображення. Завантажте файл, щоб відкрити його.',
    emptyText: 'Виберіть файл для перегляду.',
    unsupportedText: 'Перегляд цього типу файлів недоступний. Завантажте файл, щоб відкрити його.',
    pdfText:
      'Перегляд PDF залежить від браузера. Якщо документ не відображається, завантажте файл.',
  },
  expandableText: { expandLabel: 'Показати більше', collapseLabel: 'Згорнути' },
  formErrorSummary: {
    title: 'Перевірте форму',
    description: 'Виправте ці поля, перш ніж продовжити.',
  },
  itemList: { unreadLabel: 'Не прочитано' },
  kanban: {
    columnMoveLabel: (title) => `Перемістити колонку «${title}»`,
    earlierText: 'Ближче до початку',
    laterText: 'Ближче до кінця',
    columnMovedText: (title, action, position, total) =>
      `«${title}»: ${action}. Позиція ${position} з ${total}.`,
    limitedCountText: (count, limit) =>
      `${vdPlural('uk', count, { one: '# картка', few: '# картки', many: '# карток', other: '# картки' })} з ${limit}`,
    fullText: 'Ліміт вичерпано',
    lockedText: 'Заблоковано',
    label: 'Дошка',
    instructions:
      'Кожна картка має меню «Перемістити» для зміни позиції або колонки. Мишею перетягніть картку; Escape скасовує перетягування.',
    emptyText: 'Немає карток',
    invalidText: 'Не вдалося показати дошку.',
    countText: (count) =>
      vdPlural('uk', count, {
        one: '# картка',
        few: '# картки',
        many: '# карток',
        other: '# картки',
      }),
    moveLabel: (card) => `Перемістити ${card}`,
    upText: 'Вище',
    downText: 'Нижче',
    moveToText: 'Перемістити в',
    movedText: (card, column, position, total) =>
      `${card} переміщено в «${column}». Позиція ${position} з ${total}.`,
    canceledText: (card) => `Переміщення скасовано: ${card}.`,
  },
  kbd: { thenLabel: 'потім' },
  tableOfContents: { label: 'На цій сторінці' },
  gallery: {
    title: 'Галерея зображень',
    closeLabel: 'Закрити',
    previousLabel: 'Попереднє зображення',
    nextLabel: 'Наступне зображення',
    loadingText: 'Завантаження зображення…',
    errorText: 'Не вдалося завантажити зображення.',
    positionText: (position, total) => vdPlural('uk', total, { other: `${position} із #` }),
  },
  notificationList: {
    title: 'Сповіщення',
    unreadText: (count) =>
      count === 0
        ? 'Немає непрочитаних'
        : vdPlural('uk', count, {
            one: '# непрочитане',
            few: '# непрочитані',
            many: '# непрочитаних',
            other: '# непрочитаних',
          }),
    markAllReadLabel: 'Позначити всі як прочитані',
    markReadLabel: (title) => `Позначити «${title}» як прочитане`,
    markUnreadLabel: (title) => `Позначити «${title}» як непрочитане`,
    emptyText: 'Сповіщень немає.',
    loadingText: 'Завантаження сповіщень…',
  },
  navigationList: { label: 'Навігація' },
  numberInput: { decreaseLabel: 'Зменшити значення', increaseLabel: 'Збільшити значення' },
  pagination: {
    label: 'Сторінки',
    previousLabel: 'Попередня сторінка',
    nextLabel: 'Наступна сторінка',
    pageLabel: (page) => `Сторінка ${page}`,
  },
  passwordInput: { revealLabel: 'Показати пароль' },
  progressRing: { label: 'Завантаження' },
  rangeSlider: { lowerLabel: 'Мінімум', upperLabel: 'Максимум' },
  rating: {
    starLabel: (value) =>
      vdPlural('uk', value, {
        one: '# зірка з 5',
        few: '# зірки з 5',
        other: '# зірок з 5',
      }),
  },
  relativeTime: { justNowText: 'Щойно', unknownText: 'Час невідомий' },
  table: {
    sortText: (position, total, direction) =>
      vdPlural('uk', total, {
        other: `Сортування ${position} із #, ${direction === 'ascending' ? 'за зростанням' : 'за спаданням'}`,
      }),
    resizeLabel: (name) => `Змінити ширину стовпця ${name}`,
    toggleLabel: 'Показати або сховати деталі рядка',
  },
  reorderList: {
    label: 'Порядок елементів',
    instructions:
      'Змінюйте порядок кнопками «Вище» та «Нижче» або перетягніть за маркер. Escape скасовує перетягування.',
    upText: 'Вище',
    downText: 'Нижче',
    emptyText: 'Немає елементів для впорядкування.',
    invalidText: 'Не вдалося впорядкувати цей список.',
    movedText: (label, position, total) => `${label}. Позиція ${position} з ${total}.`,
    canceledText: (label) => `Переміщення скасовано: ${label}.`,
  },
  schedule: {
    label: 'Розклад',
    todayText: 'Сьогодні',
    previousLabel: 'Попередній період',
    nextLabel: 'Наступний період',
    viewLabel: 'Вигляд',
    monthText: 'Місяць',
    weekText: 'Тиждень',
    dayText: 'День',
    agendaText: 'Список',
    allDayText: 'Весь день',
    emptyText: 'Немає подій у цьому періоді',
    invalidText: 'Не вдалося показати ці події.',
    moreText: (count) => `ще ${count}`,
    eventsText: (count) =>
      vdPlural('uk', count, { one: '# подія', few: '# події', many: '# подій', other: '# події' }),
    changedText: (title, when) => `${title}: перенесено на ${when}.`,
    canceledText: (title) => `Зміну скасовано: ${title}.`,
    unassignedText: 'Без призначення',
  },
  searchInput: { clearLabel: 'Очистити пошук', loadingLabel: 'Пошук' },
  select: { emptyText: 'Немає варіантів', loadingText: 'Завантаження…' },
  multiSelect: {
    removeLabel: (label) => `Вилучити ${label}`,
    selectionLabel: (count) => `Обрано: ${count}`,
    selectAllText: 'Вибрати всі',
    createLabel: (text) => `Додати «${text}»`,
    limitLabel: (count) =>
      vdPlural('uk', count, {
        one: 'Досягнуто ліміту: # варіант',
        few: 'Досягнуто ліміту: # варіанти',
        other: 'Досягнуто ліміту: # варіантів',
      }),
  },
  sidebar: { label: 'Навігація', closeLabel: 'Закрити' },
  board: { playedLabel: 'Зіграно' },
  stat: { increaseLabel: 'Зростання', decreaseLabel: 'Падіння', unchangedLabel: 'Без змін' },
  stepper: { label: 'Кроки', completedLabel: 'Завершено', errorLabel: 'Потребує уваги' },
  tagInput: {
    addLabel: 'Додати тег',
    tagsLabel: 'Теги',
    removeLabel: (tag) => `Вилучити ${tag}`,
    addedMessage: (tag) => `Додано ${tag}.`,
    removedMessage: (tag) => `Вилучено ${tag}.`,
    duplicateMessage: (tag) => `${tag} вже додано.`,
  },
  timeInput: {
    pickerLabel: 'Обрати час',
    hoursLabel: 'Години',
    minutesLabel: 'Хвилини',
    emptyLabel: 'Немає доступного часу',
  },
  timeline: {
    label: 'Хронологія подій',
    statusLabel: {
      neutral: 'Подія',
      success: 'Завершено',
      warning: 'Потребує уваги',
      danger: 'Помилка',
      info: 'Оновлення',
    },
  },
  toast: { label: 'Сповіщення', closeLabel: 'Закрити' },
  toolbar: { label: 'Панель інструментів' },
  tree: { label: 'Дерево' },
  filterBuilder: {
    label: 'Фільтри',
    match: 'Збіг умов',
    all: 'Усі умови',
    any: 'Будь-яка умова',
    field: 'Поле',
    operator: 'Оператор',
    value: 'Значення',
    from: 'Від',
    to: 'До',
    addCondition: 'Додати умову',
    addGroup: 'Додати групу',
    empty: 'Додайте умову, щоб звузити пошук.',
    missing: 'Це поле більше недоступне.',
    group: 'Група',
    condition: 'Умова',
    removeGroup: 'Видалити групу',
    removeCondition: 'Видалити умову',
    operators: {
      contains: 'містить',
      notContains: 'не містить',
      equals: 'дорівнює',
      notEquals: 'не дорівнює',
      startsWith: 'починається з',
      isEmpty: 'порожнє',
      isNotEmpty: 'не порожнє',
      less: 'менше ніж',
      lessOrEqual: 'не більше ніж',
      greater: 'більше ніж',
      greaterOrEqual: 'не менше ніж',
      between: 'між',
      on: 'саме',
      before: 'до',
      after: 'після',
      isTrue: 'так',
      isFalse: 'ні',
      isAnyOf: 'одне з',
      isNoneOf: 'жодне з',
    },
  },
  treeSelect: {
    countText: (count) =>
      vdPlural('uk', count, {
        one: 'Вибрано # елемент',
        few: 'Вибрано # елементи',
        many: 'Вибрано # елементів',
        other: 'Вибрано # елемента',
      }),
    clearLabel: 'Очистити вибір',
  },
  uploadList: {
    label: 'Завантаження',
    labels: {
      status: {
        queued: 'У черзі',
        uploading: 'Завантажується',
        success: 'Завантажено',
        error: 'Не вдалося завантажити',
        canceled: 'Скасовано',
      },
      cancel: 'Скасувати',
      retry: 'Повторити',
      remove: 'Видалити',
      empty: 'Виберіть файли, щоб почати завантаження.',
    },
  },
};
