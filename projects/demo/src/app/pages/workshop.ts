import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  afterRenderEffect,
  Component,
  ElementRef,
  Renderer2,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { VD_AUTOCOMPLETE, type VdAutocompleteOption } from '@vadem/ui/autocomplete';
import { VdBadge, type VdBadgeVariant } from '@vadem/ui/badge';
import { VdButton, type VdButtonSize, type VdButtonVariant } from '@vadem/ui/button';
import { type VdIsoDate } from '@vadem/ui/calendar';
import { type VdDateRange } from '@vadem/ui/date-range-picker';
import { VdCheckbox } from '@vadem/ui/checkbox';
import { VdCopyButton } from '@vadem/ui/copy-button';
import { VdChoice, VdField } from '@vadem/ui/field';
import { VdInput } from '@vadem/ui/input';
import { vdMatchesQuery } from '@vadem/ui/keyboard';
import { VdRadio } from '@vadem/ui/radio';
import { VdMultiSelect, VdOption, VdSelect } from '@vadem/ui/select';
import { VdSwitch } from '@vadem/ui/switch';
import { type VdTableSize } from '@vadem/ui/table';
import { VD_SEARCH_INPUT } from '@vadem/ui/search-input';
import { NAV } from '../app.routes';
import { WorkshopSchedule } from './workshop-schedule';
import { WorkshopTable } from './workshop-table';
import { WorkshopExamplePanel, type WorkshopSection } from './workshop-example-panel';
import {
  readWorkshopProductSetup,
  readWorkshopProperties,
  type WorkshopProperty,
} from './workshop-properties';
import {
  preferredWorkshopSection,
  workshopProductStory,
  workshopScenarioGroups,
} from './workshop-scenarios';

const examples = {
  Button: [
    'button',
    'Назвіть дію дієсловом. Для переходу на іншу сторінку використовуйте посилання.',
  ],
  Input: ['input', 'Залишайте назву поля видимою після введення тексту.'],
  Checkbox: [
    'choice',
    'Дайте змогу вибрати кілька незалежних параметрів. Підпис теж має реагувати на натискання.',
  ],
  Radio: [
    'radio',
    'Об’єднайте взаємовиключні варіанти спільним name. Між ними можна переходити стрілками.',
  ],
  Switch: ['choice', 'Використовуйте для параметрів, які набувають чинності одразу.'],
  Badge: [
    'card',
    'Позначайте стан коротким текстом, щоб його можна було розпізнати й без кольору.',
  ],
  Select: [
    'select',
    'Використовуйте для одного вибору зі сталого списку. Короткі назви допомагають швидко порівняти варіанти.',
  ],
  Autocomplete: [
    'autocomplete',
    'Додавайте підказки до текстового поля, коли можна залишити власне значення. Показуйте, що робити, якщо збігів немає.',
  ],
  'Multi-select': [
    'multi-select',
    'Використовуйте для кількох значень зі сталого списку. Вибрані значення мають залишатися видимими й видалятися окремо.',
  ],
  Table: [
    'table',
    'Вирівнюйте суми до кінця колонки й залишайте підписи статусів видимими. На вузьких екранах прокручується сама таблиця.',
  ],
} as const;
type Kind = keyof typeof examples;

const projectRoles = [
  { value: 'viewer', label: 'Спостерігач', disabled: false },
  { value: 'editor', label: 'Редактор', disabled: false },
  { value: 'admin', label: 'Адміністратор (лише вручну)', disabled: true },
] as const;

const cities: readonly VdAutocompleteOption[] = [
  { id: 'kyiv', label: 'Київ', description: 'Столиця України' },
  { id: 'lviv', label: 'Львів', description: 'Львівська область' },
  { id: 'luhansk', label: 'Луганськ', description: 'Луганська область' },
  { id: 'lutsk', label: 'Луцьк', description: 'Волинська область' },
  { id: 'lubny', label: 'Лубни', description: 'Полтавська область' },
  { id: 'rivne', label: 'Рівне', description: 'Рівненська область' },
];

const notificationChannels = [
  { value: 'in-app', label: 'У застосунку' },
  { value: 'email', label: 'Електронна пошта' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'slack', label: 'Slack' },
] as const;

type SizedControl = 'Button' | 'Input' | 'Select' | 'Autocomplete' | 'Multi-select';

@Component({
  selector: 'demo-workshop',
  imports: [
    NgTemplateOutlet,
    FormsModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    VD_SEARCH_INPUT,
    WorkshopSchedule,
    WorkshopExamplePanel,
    VdBadge,
    VdButton,
    VdCheckbox,
    VdCopyButton,
    VdChoice,
    VdField,
    VdSelect,
    VdMultiSelect,
    VD_AUTOCOMPLETE,
    VdOption,
    VdInput,
    VdRadio,
    VdSwitch,
    WorkshopTable,
  ],
  templateUrl: './workshop.html',
  styleUrl: './workshop.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class Workshop {
  protected readonly kinds = Object.keys(examples) as Kind[];
  protected readonly fields: Kind[] = [
    'Badge',
    'Input',
    'Select',
    'Autocomplete',
    'Radio',
    'Checkbox',
    'Switch',
    'Multi-select',
    'Button',
  ];
  protected readonly projectRoles = projectRoles;
  protected readonly projectRole = signal<string | null>(null);
  protected readonly notificationChannels = notificationChannels;
  protected readonly selectedChannels = signal<string[]>(['in-app']);
  protected readonly removeChannelLabel = (label: string): string => `Видалити канал «${label}»`;
  protected readonly selectedChannelsLabel = (count: number): string =>
    `Вибрано каналів: ${count}.`;
  protected readonly projectCity = signal('');
  protected readonly cityQuery = computed(() => this.projectCity().trim());
  protected readonly cityMatches = computed(() =>
    cities.filter(({ label }) => vdMatchesQuery(label, this.cityQuery())),
  );
  protected readonly cityResultsText = (count: number): string => `Кількість підказок: ${count}.`;
  protected readonly kind = signal<Kind>('Button');
  protected readonly guide = computed(() => examples[this.kind()]);
  protected readonly product = signal(false);
  protected readonly exampleOpen = signal(false);
  protected readonly scheduleOpen = signal(false);
  protected readonly schedulePeriod = signal<VdDateRange | null>(null);
  protected readonly scheduleDate = signal<VdIsoDate | null>(null);
  protected readonly scheduleTime = signal('09:00');
  protected readonly catalogQuery = signal('');
  protected readonly productScreens = NAV.find(({ label }) => label === 'Screens')?.items ?? [];
  private readonly catalog = NAV.filter(({ label }) => label !== 'Gallery' && label !== 'Screens');
  protected readonly scenarios = workshopScenarioGroups(this.catalog);
  protected readonly scenarioName = signal(this.scenarios[0].label);
  protected readonly activeScenario = computed(
    () => this.scenarios.find(({ label }) => label === this.scenarioName()) ?? this.scenarios[0],
  );
  protected readonly mobilePropertiesOpen = signal(false);
  protected readonly activeExample = signal<string | undefined>(undefined);
  protected readonly productStory = computed(() => {
    const selected = this.activeSection();
    const sections = this.exampleSections();
    const preferred = preferredWorkshopSection(this.exampleItem());
    const main = (sections.find(({ key }) => key === preferred) ?? sections[0])?.key;
    return !selected || selected === main ? workshopProductStory(this.activeExample()) : undefined;
  });
  protected readonly exampleSections = signal<readonly WorkshopSection[]>([]);
  protected readonly exampleProperties = signal<readonly WorkshopProperty[]>([]);
  protected readonly activeSection = signal('');
  protected readonly canvasDensity = signal('');
  protected readonly canvasRtl = signal(false);
  protected readonly canvasNarrow = signal(false);
  protected readonly exampleItem = computed(() =>
    this.catalog.flatMap(({ items }) => items).find(({ path }) => path === this.activeExample()),
  );
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly renderer = inject(Renderer2);
  private readonly exampleCanvas = viewChild<ElementRef<HTMLElement>>('exampleCanvas');
  private readonly productSetup = signal<((compact: boolean, product: boolean) => void) | null>(
    null,
  );
  private sectionNodes: HTMLElement[] = [];

  protected readonly catalogGroups = computed(() => {
    const query = this.catalogQuery().trim().toLowerCase();
    if (!query) return this.catalog;

    return this.catalog
      .map((group) => ({
        ...group,
        items: group.items.filter(({ path, label }) =>
          `${label} ${path} ${group.label}`.toLowerCase().includes(query),
        ),
      }))
      .filter(({ items }) => items.length);
  });
  private readonly router = inject(Router);
  protected readonly rulers = signal(true);
  protected readonly dimensions = signal('');
  protected readonly sizes: VdButtonSize[] = ['sm', 'md', 'lg'];
  protected readonly variants: VdButtonVariant[] = ['primary', 'secondary', 'ghost', 'danger'];
  protected readonly tones: VdBadgeVariant[] = [
    'neutral',
    'accent',
    'success',
    'info',
    'warning',
    'danger',
  ];
  protected readonly variant = signal<VdButtonVariant>('primary');
  protected readonly tone = signal<VdBadgeVariant>('success');
  protected readonly dot = signal(true);
  protected readonly tableSizes: VdTableSize[] = ['sm', 'md'];
  protected readonly tableSize = signal<VdTableSize>('md');
  protected readonly size = signal<Record<SizedControl, VdButtonSize>>({
    Button: 'md',
    Input: 'md',
    Select: 'md',
    Autocomplete: 'md',
    'Multi-select': 'md',
  });
  protected readonly disabled = signal<Partial<Record<Kind, boolean>>>({});
  protected readonly name = signal('Лісова майстерня');
  protected readonly costs = signal(true);
  protected readonly alerts = signal(false);
  protected readonly weekly = signal(true);
  protected readonly result = signal('');
  protected readonly action = computed(() =>
    this.variant() === 'danger' ? 'Видалити проєкт' : 'Зберегти зміни',
  );
  private readonly sample = viewChild<ElementRef<HTMLElement>>('sample');

  constructor() {
    afterRenderEffect({
      mixedReadWrite: () => {
        const setup = this.productSetup();
        const canvas = this.exampleCanvas()?.nativeElement;
        const product = this.product();
        if (setup && canvas) {
          untracked(() => setup(canvas.clientWidth < 520, product));
        }
      },
    });

    afterRenderEffect({
      mixedReadWrite: () => {
        const path = this.activeExample();
        const canvas = this.exampleCanvas()?.nativeElement;
        if (!path || !canvas) return;

        const view = canvas.querySelector(':scope > router-outlet + *');
        this.sectionNodes = Array.from(
          view?.querySelectorAll<HTMLElement>(':scope > .demo-section') ?? [],
        );
        this.exampleSections.set(
          this.sectionNodes.map((section, index) => ({
            key: this.sectionKey(section, index),
            title: section.querySelector('h2')?.textContent?.trim() || `Приклад ${index + 1}`,
          })),
        );
      },
    });
    afterRenderEffect({
      write: () => {
        const sections = this.exampleSections();
        const selected = this.effectiveSection();
        this.sectionNodes.forEach((section, index) => {
          if (selected && sections[index]?.key !== selected) {
            this.renderer.addClass(section, 'workshop-section-hidden');
          } else {
            this.renderer.removeClass(section, 'workshop-section-hidden');
          }
        });
      },
    });

    effect((cleanup) => {
      const el = this.sample()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => {
        this.dimensions.set(el.offsetWidth + ' × ' + el.offsetHeight + ' px');
      });
      observer.observe(el);
      cleanup(() => observer.disconnect());
    });
  }

  protected readonly effectiveSection = computed(() => {
    const sections = this.exampleSections();
    const selected = this.activeSection();
    if (selected || !this.product()) return selected;
    const preferred = preferredWorkshopSection(this.exampleItem());
    return (sections.find(({ key }) => key === preferred) ?? sections[0])?.key ?? '';
  });

  protected selectMode(product: boolean): void {
    this.activeSection.set('');
    this.mobilePropertiesOpen.set(false);
    this.product.set(product);
    if (!product) this.scheduleOpen.set(false);
  }

  protected selectScenario(label: string | null): void {
    const scenario = this.scenarios.find((item) => item.label === label);
    if (!scenario) return;
    this.scenarioName.set(scenario.label);
    const first = scenario.items.find(({ path }) => path === scenario.first) ?? scenario.items[0];
    if (first) void this.router.navigate(['/workshop', first.path]);
  }

  protected navigateToExample(path: string): void {
    if (this.activeScenario().items.some((item) => item.path === path)) {
      void this.router.navigate(['/workshop', path]);
    }
  }

  protected selectSchedule(): void {
    this.scheduleOpen.set(true);
    if (this.exampleOpen()) void this.router.navigate(['/workshop']);
  }

  protected selectControl(kind: Kind): void {
    this.scheduleOpen.set(false);
    this.kind.set(kind);
    this.result.set('');
    if (this.exampleOpen()) void this.router.navigate(['/workshop']);
  }

  protected closeCatalogOnPick(event: MouseEvent, details: HTMLDetailsElement): void {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    details.querySelector('summary')?.focus();
    details.open = false;
  }

  protected onExampleOpened(instance: unknown): void {
    const path = this.activatedRoute.firstChild?.snapshot.routeConfig?.path;
    this.exampleOpen.set(true);
    this.scheduleOpen.set(false);
    this.activeSection.set('');
    this.mobilePropertiesOpen.set(false);
    this.activeExample.set(path);
    this.exampleProperties.set(readWorkshopProperties(instance));
    this.productSetup.set(readWorkshopProductSetup(instance));
    const scenario = this.scenarios.find(({ items }) => items.some((item) => item.path === path));
    if (scenario) this.scenarioName.set(scenario.label);
  }

  protected onExampleClosed(): void {
    this.exampleOpen.set(false);
    this.activeExample.set(undefined);
    this.exampleProperties.set([]);
    this.productSetup.set(null);
    this.exampleSections.set([]);
    this.sectionNodes = [];
  }

  private sectionKey(element: HTMLElement, index: number): string {
    return element.getAttribute('aria-labelledby') || element.id || String(index);
  }

  protected setVariant(value: string | null): void {
    const variant = this.variants.find((item) => item === value);
    if (!variant) return;

    this.variant.set(variant);
    this.result.set('');
  }

  protected setSize(value: string | null): void {
    const size = this.sizes.find((item) => item === value);
    const kind = this.kind();
    if (
      !size ||
      (kind !== 'Button' &&
        kind !== 'Input' &&
        kind !== 'Select' &&
        kind !== 'Autocomplete' &&
        kind !== 'Multi-select')
    ) {
      return;
    }

    this.size.update((current) => ({ ...current, [kind]: size }));
  }

  protected setTone(value: string | null): void {
    const tone = this.tones.find((item) => item === value);
    if (tone) this.tone.set(tone);
  }

  protected setTableSize(value: string | null): void {
    if (value === 'sm' || value === 'md') this.tableSize.set(value);
  }

  protected setDisabled(value: boolean) {
    this.disabled.update((d) => ({ ...d, [this.kind()]: value }));
  }
  protected readonly snippet = computed(() => {
    const kind = this.kind();
    const off = this.disabled()[kind] ? ' disabled' : '';
    const checked = (on: boolean) => (on ? ' checked' : '');
    switch (kind) {
      case 'Button':
        return `<button vdButton type="button" variant="${this.variant()}" size="${this.size().Button}"${off}>\n  ${this.action()}\n</button>`;
      case 'Input': {
        const value = this.name()
          .replaceAll('&', '&amp;')
          .replaceAll('"', '&quot;')
          .replaceAll('<', '&lt;')
          .replaceAll('{', '&#123;')
          .replaceAll('@', '&#64;')
          .replaceAll('}', '&#125;');
        return `<label>Назва проєкту\n  <input vdInput size="${this.size().Input}" value="${value}"${off} />\n</label>`;
      }
      case 'Badge':
        return `<span vdBadge variant="${this.tone()}"${this.dot() ? ' dot' : ''}>Активний</span>`;
      case 'Select': {
        const value = this.projectRole();
        const selected = value ? ` value="${value}"` : '';
        const options = this.projectRoles
          .map(
            ({ value, label, disabled }) =>
              `    <vd-option value="${value}"${disabled ? ' disabled' : ''}>${label}</vd-option>`,
          )
          .join('\n');

        return `<vd-field label="Роль нових учасників">
  <vd-select size="${this.size().Select}" placeholder="Оберіть роль"${selected}${off}>
${options}
  </vd-select>
</vd-field>`;
      }
      case 'Autocomplete':
        return `<vd-field label="Місто команди">
  <input
    [vdAutocomplete]="citySuggestions"
    [(ngModel)]="projectCity"
    size="${this.size().Autocomplete}"
    placeholder="Наприклад, Луцьк"${off}
  />
  <vd-autocomplete
    #citySuggestions
    [options]="cityMatches()"
    [highlightQuery]="cityQuery()"
    label="Підказки міст"
    emptyText="Збігів немає. Можна залишити введене місто."
  />
</vd-field>`;
      case 'Multi-select': {
        const value = this.selectedChannels()
          .map((channel) => `'${channel}'`)
          .join(', ');
        const options = this.notificationChannels
          .map(({ value, label }) => `    <vd-option value="${value}">${label}</vd-option>`)
          .join('\n');

        return `<vd-field label="Канали сповіщень">
  <vd-multi-select
    [value]="[${value}]"
    size="${this.size()['Multi-select']}"
    placeholder="Додати канал"
    emptyText="Каналів не знайдено."${off}
  >
${options}
  </vd-multi-select>
</vd-field>`;
      }
      case 'Table':
        return `<div vdTableScroll aria-label="Таблиця рахунків">
  <table vdTable size="${this.tableSize()}">
    <thead>
      <tr>
        <th scope="col">Клієнт</th>
        <th scope="col" data-numeric>Сума</th>
        <th scope="col">Статус</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">Іскра Медіа</th>
        <td data-numeric><bdi>8 400,00 ₴</bdi></td>
        <td><span vdBadge dot>Чернетка</span></td>
      </tr>
    </tbody>
  </table>
</div>`;
      case 'Radio':
        return ['Щодня', 'Щотижня']
          .map(
            (label, i) =>
              `<label vdChoice><input vdRadio type="radio" name="report" value="${i ? 'week' : 'day'}"${checked(this.weekly() === !!i)}${off} />${label}</label>`,
          )
          .join('\n');
      default:
        return `<label vdChoice>\n  <input type="checkbox" vd${kind}${checked(kind === 'Switch' ? this.alerts() : this.costs())}${off} />\n  ${kind === 'Switch' ? 'Сповіщення про зміни' : 'Додавати звіт про витрати'}\n</label>`;
    }
  });
}
