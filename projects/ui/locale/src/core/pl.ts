import { vdPlural, type VdLocale } from './locale';

const characters = (count: number) =>
  vdPlural('pl', count, { one: '# znak', few: '# znaki', many: '# znaków', other: '# znaku' });
const cards = (count: number) =>
  vdPlural('pl', count, { one: '# karta', few: '# karty', many: '# kart', other: '# karty' });

export const vdLocalePl: VdLocale = {
  code: 'pl',
  activeFilters: {
    label: 'Aktywne filtry',
    clearText: 'Wyczyść wszystkie',
    emptyText: 'Nie zastosowano filtrów.',
    invalidText: 'Nie udało się wyświetlić tych filtrów.',
    removeLabel: (label, value) => `Usuń filtr ${label}: ${value}`,
  },
  alert: { dismissLabel: 'Zamknij komunikat' },
  alertDialog: {
    confirmLabel: 'Potwierdź',
    cancelLabel: 'Anuluj',
    pendingText: 'Trwa wykonywanie… Proszę czekać.',
    errorText: 'Nie udało się wykonać działania. Spróbuj ponownie lub anuluj.',
  },
  amountInput: {
    errorLabel: 'Wpisz kwotę, na przykład 1 234,50.',
    rangeLabel: (min, max) =>
      min === null
        ? `Nie więcej niż ${max}.`
        : max === null
          ? `Nie mniej niż ${min}.`
          : `Od ${min} do ${max}.`,
  },
  autocomplete: {
    label: 'Podpowiedzi',
    loadingText: 'Wczytywanie podpowiedzi…',
    emptyText: 'Brak podpowiedzi. Możesz wpisać własny tekst.',
    resultsText: (count) =>
      vdPlural('pl', count, {
        one: 'Dostępna # podpowiedź.',
        few: 'Dostępne # podpowiedzi.',
        other: 'Dostępnych # podpowiedzi.',
      }),
  },
  breadcrumbs: { label: 'Ścieżka nawigacji' },
  bulkBar: {
    label: 'Działania zbiorcze',
    selectionLabel: (count) => `Wybrano: ${count}`,
    clearLabel: 'Wyczyść wybór',
  },
  calendar: { previousLabel: 'Poprzedni miesiąc', nextLabel: 'Następny miesiąc' },
  characterCount: {
    countText: (used, limit) => (limit === null ? characters(used) : `${used} / ${limit}`),
    remainingText: (count) => `Pozostało: ${characters(count)}.`,
    overText: (count) => `Przekroczono limit o ${characters(count)}.`,
    limitText: 'Osiągnięto limit znaków.',
  },
  chart: {
    tableLabel: 'Tabela danych',
    categoryLabel: 'Kategoria',
    rangeLabel: 'Zakres',
    trendSummary: (first, last, min, max) =>
      `od ${first} do ${last}, minimum ${min}, maksimum ${max}`,
    totalLabel: 'Razem',
    otherLabel: 'Inne',
    rowLabel: 'Wiersz',
    seriesLabel: 'Seria',
    pointLabel: 'Punkt',
    xLabel: 'X',
    yLabel: 'Y',
  },
  datePicker: {
    openLabel: 'Wybierz datę',
    dialogLabel: 'Wybierz datę',
    previousLabel: 'Poprzedni miesiąc',
    nextLabel: 'Następny miesiąc',
  },
  colorPicker: {
    placeholder: 'Wybierz kolor',
    pickerLabel: 'Wybierz kolor',
    hexLabel: 'Kolor HEX',
    paletteLabel: 'Paleta',
    applyLabel: 'Zastosuj kolor',
    errorLabel: 'Wpisz kolor w formacie HEX, na przykład #6D4BD3',
  },
  contextMenu: { label: 'Działania' },
  command: {
    label: 'Szukaj poleceń',
    placeholder: 'Szukaj poleceń…',
    emptyText: 'Nie znaleziono poleceń',
    loadingText: 'Wczytywanie poleceń…',
  },
  copyButton: {
    label: 'Kopiuj',
    copyingLabel: 'Kopiowanie…',
    copiedLabel: 'Skopiowano',
    errorLabel: 'Spróbuj ponownie',
    errorMessage: 'Nie udało się skopiować. Zaznacz tekst i skopiuj go ręcznie.',
  },
  dateTimeInput: {
    groupLabel: 'Data i godzina',
    dateLabel: 'Data',
    timeLabel: 'Godzina',
    errorLabel: 'Wpisz poprawną datę i godzinę',
  },
  monthPicker: {
    monthLabel: 'Wybierz miesiąc',
    yearLabel: 'Wybierz rok',
    previousYear: 'Poprzedni rok',
    nextYear: 'Następny rok',
    previousPage: 'Poprzednie 12 lat',
    nextPage: 'Następne 12 lat',
    clearLabel: 'Wyczyść',
  },
  dateRangePicker: {
    presetsLabel: 'Gotowe zakresy',
    groupLabel: 'Zakres dat',
    startLabel: 'Data początkowa',
    endLabel: 'Data końcowa',
    openLabel: 'Wybierz zakres dat',
    pickerLabel: 'Wybierz zakres dat',
    previousLabel: 'Poprzedni miesiąc',
    nextLabel: 'Następny miesiąc',
    startInstruction: 'Wybierz datę początkową',
    endInstruction: 'Wybierz datę końcową',
    errorLabel: 'Wpisz poprawny zakres: koniec nie może być wcześniejszy niż początek',
  },
  editableText: {
    emptyText: 'Dodaj wartość',
    editLabel: (label, value) => `Edytuj ${label}: ${value}`,
    saveLabel: 'Zapisz',
    cancelLabel: 'Anuluj',
    savingText: 'Zapisywanie…',
    savedText: 'Zapisano.',
    saveErrorText: 'Nie udało się zapisać. Tekst pozostał w polu; spróbuj ponownie.',
    requiredText: 'Wpisz wartość.',
    tooLongText: (limit) => `Limit znaków: ${limit}.`,
  },
  fileSize: { unknownText: 'Nieznany rozmiar' },
  filePreview: {
    title: 'Podgląd pliku',
    closeLabel: 'Zamknij',
    downloadLabel: 'Pobierz',
    loadingText: 'Wczytywanie podglądu…',
    errorText: 'Nie udało się wyświetlić obrazu. Pobierz plik, aby go otworzyć.',
    emptyText: 'Wybierz plik do podglądu.',
    unsupportedText: 'Podgląd tego typu pliku jest niedostępny. Pobierz plik, aby go otworzyć.',
    pdfText: 'Podgląd PDF zależy od przeglądarki. Jeśli dokument się nie wyświetla, pobierz plik.',
  },
  expandableText: { expandLabel: 'Pokaż więcej', collapseLabel: 'Pokaż mniej' },
  formErrorSummary: {
    title: 'Sprawdź formularz',
    description: 'Popraw poniższe pola, zanim przejdziesz dalej.',
  },
  itemList: { unreadLabel: 'Nieprzeczytane' },
  kanban: {
    columnMoveLabel: (title) => `Przenieś kolumnę „${title}”`,
    earlierText: 'Bliżej początku',
    laterText: 'Bliżej końca',
    columnMovedText: (title, action, position, total) =>
      `„${title}”: ${action}. Pozycja ${position} z ${total}.`,
    limitedCountText: (count, limit) => `${cards(count)} z ${limit}`,
    fullText: 'Osiągnięto limit',
    lockedText: 'Zablokowano',
    label: 'Tablica',
    instructions:
      'Każda karta ma menu „Przenieś” do zmiany pozycji lub kolumny. Myszą przeciągnij kartę; Escape anuluje przeciąganie.',
    emptyText: 'Brak kart',
    invalidText: 'Nie udało się wyświetlić tablicy.',
    countText: cards,
    moveLabel: (card) => `Przenieś ${card}`,
    upText: 'Wyżej',
    downText: 'Niżej',
    moveToText: 'Przenieś do',
    movedText: (card, column, position, total) =>
      `${card}: przeniesiono do „${column}”. Pozycja ${position} z ${total}.`,
    canceledText: (card) => `Anulowano przenoszenie: ${card}.`,
  },
  kbd: { thenLabel: 'potem' },
  tableOfContents: { label: 'Na tej stronie' },
  gallery: {
    title: 'Galeria zdjęć',
    closeLabel: 'Zamknij',
    previousLabel: 'Poprzednie zdjęcie',
    nextLabel: 'Następne zdjęcie',
    loadingText: 'Wczytywanie zdjęcia…',
    errorText: 'Nie udało się wczytać zdjęcia.',
    positionText: (position, total) => `${position} z ${total}`,
  },
  notificationList: {
    title: 'Powiadomienia',
    unreadText: (count) =>
      count === 0
        ? 'Brak nieprzeczytanych'
        : vdPlural('pl', count, {
            one: '# nieprzeczytane',
            few: '# nieprzeczytane',
            other: '# nieprzeczytanych',
          }),
    markAllReadLabel: 'Oznacz wszystkie jako przeczytane',
    markReadLabel: (title) => `Oznacz „${title}” jako przeczytane`,
    markUnreadLabel: (title) => `Oznacz „${title}” jako nieprzeczytane`,
    emptyText: 'Brak powiadomień.',
    loadingText: 'Wczytywanie powiadomień…',
  },
  navigationList: { label: 'Nawigacja' },
  numberInput: { decreaseLabel: 'Zmniejsz wartość', increaseLabel: 'Zwiększ wartość' },
  pagination: {
    label: 'Strony',
    previousLabel: 'Poprzednia strona',
    nextLabel: 'Następna strona',
    pageLabel: (page) => `Strona ${page}`,
  },
  passwordInput: { revealLabel: 'Pokaż hasło' },
  progressRing: { label: 'Wczytywanie' },
  rangeSlider: { lowerLabel: 'Minimum', upperLabel: 'Maksimum' },
  rating: {
    starLabel: (value) =>
      vdPlural('pl', value, {
        one: '# gwiazdka z 5',
        few: '# gwiazdki z 5',
        many: '# gwiazdek z 5',
        other: '# gwiazdki z 5',
      }),
  },
  relativeTime: { justNowText: 'Przed chwilą', unknownText: 'Nieznany czas' },
  table: {
    sortText: (position, total, direction) =>
      `Sortowanie ${position} z ${total}, ${direction === 'ascending' ? 'rosnąco' : 'malejąco'}`,
    resizeLabel: (name) => `Zmień szerokość kolumny ${name}`,
    toggleLabel: 'Pokaż lub ukryj szczegóły wiersza',
  },
  reorderList: {
    label: 'Kolejność elementów',
    instructions:
      'Zmieniaj kolejność przyciskami „Wyżej” i „Niżej” lub przeciągnij uchwyt. Escape anuluje przeciąganie.',
    upText: 'Wyżej',
    downText: 'Niżej',
    emptyText: 'Brak elementów do uporządkowania.',
    invalidText: 'Nie można zmienić kolejności tej listy.',
    movedText: (label, position, total) => `${label}. Pozycja ${position} z ${total}.`,
    canceledText: (label) => `Anulowano przenoszenie: ${label}.`,
  },
  schedule: {
    label: 'Harmonogram',
    todayText: 'Dzisiaj',
    previousLabel: 'Poprzedni okres',
    nextLabel: 'Następny okres',
    viewLabel: 'Widok',
    monthText: 'Miesiąc',
    weekText: 'Tydzień',
    dayText: 'Dzień',
    agendaText: 'Lista',
    allDayText: 'Cały dzień',
    emptyText: 'Brak wydarzeń w tym okresie',
    invalidText: 'Nie udało się wyświetlić tych wydarzeń.',
    moreText: (count) => `jeszcze ${count}`,
    eventsText: (count) =>
      vdPlural('pl', count, {
        one: '# wydarzenie',
        few: '# wydarzenia',
        many: '# wydarzeń',
        other: '# wydarzenia',
      }),
    changedText: (title, when) => `${title}: przeniesiono na ${when}.`,
    canceledText: (title) => `Anulowano zmianę: ${title}.`,
    unassignedText: 'Nieprzypisane',
  },
  searchInput: { clearLabel: 'Wyczyść wyszukiwanie', loadingLabel: 'Wyszukiwanie' },
  select: { emptyText: 'Brak opcji', loadingText: 'Wczytywanie…' },
  multiSelect: {
    removeLabel: (label) => `Usuń ${label}`,
    selectionLabel: (count) => `Wybrano: ${count}`,
    selectAllText: 'Zaznacz wszystkie',
    createLabel: (text) => `Dodaj „${text}”`,
    limitLabel: (count) =>
      vdPlural('pl', count, {
        one: 'Osiągnięto limit: # opcja',
        few: 'Osiągnięto limit: # opcje',
        other: 'Osiągnięto limit: # opcji',
      }),
  },
  sidebar: { label: 'Nawigacja', closeLabel: 'Zamknij' },
  board: { playedLabel: 'Rozegrano' },
  stat: { increaseLabel: 'Wzrost', decreaseLabel: 'Spadek', unchangedLabel: 'Bez zmian' },
  stepper: { label: 'Kroki', completedLabel: 'Ukończono', errorLabel: 'Wymaga uwagi' },
  tagInput: {
    addLabel: 'Dodaj tag',
    tagsLabel: 'Tagi',
    removeLabel: (tag) => `Usuń ${tag}`,
    addedMessage: (tag) => `Dodano ${tag}.`,
    removedMessage: (tag) => `Usunięto ${tag}.`,
    duplicateMessage: (tag) => `Tag ${tag} już dodano.`,
  },
  timeInput: {
    pickerLabel: 'Wybierz godzinę',
    hoursLabel: 'Godziny',
    minutesLabel: 'Minuty',
    emptyLabel: 'Brak dostępnych godzin',
  },
  timeline: {
    label: 'Oś czasu aktywności',
    statusLabel: {
      neutral: 'Wydarzenie',
      success: 'Ukończono',
      warning: 'Wymaga uwagi',
      danger: 'Błąd',
      info: 'Aktualizacja',
    },
  },
  toast: { label: 'Powiadomienia', closeLabel: 'Zamknij' },
  toolbar: { label: 'Pasek narzędzi' },
  tree: { label: 'Drzewo' },
  treeSelect: {
    countText: (count) =>
      vdPlural('pl', count, {
        one: 'Wybrano # element',
        few: 'Wybrano # elementy',
        many: 'Wybrano # elementów',
        other: 'Wybrano # elementu',
      }),
    clearLabel: 'Wyczyść wybór',
  },
  uploadList: {
    label: 'Przesyłanie plików',
    labels: {
      status: {
        queued: 'W kolejce',
        uploading: 'Przesyłanie',
        success: 'Przesłano',
        error: 'Nie udało się przesłać',
        canceled: 'Anulowano',
      },
      cancel: 'Anuluj',
      retry: 'Ponów',
      remove: 'Usuń',
      empty: 'Wybierz pliki, aby rozpocząć przesyłanie.',
    },
  },
};
