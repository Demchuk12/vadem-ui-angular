import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  isDevMode,
  signal,
} from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { VD_VERSION } from '@vadem/ui';
import { VdBadge } from '@vadem/ui/badge';
import { VdButton } from '@vadem/ui/button';
import { VdCard } from '@vadem/ui/card';
import { VdBarChart } from '@vadem/ui/chart';
import { VdCopyButton } from '@vadem/ui/copy-button';
import { VD_DIALOG } from '@vadem/ui/dialog';
import { VdChoice, VdField } from '@vadem/ui/field';
import { VdIcon } from '@vadem/ui/icon';
import { VdInput } from '@vadem/ui/input';
import { VdPopover, VdPopoverTrigger } from '@vadem/ui/popover';
import { VdSegment, VdSegmented } from '@vadem/ui/segmented';
import { VdMultiSelect, VdOption, VdSelect } from '@vadem/ui/select';
import { VdSlider } from '@vadem/ui/slider';
import { VdStat } from '@vadem/ui/stat';
import { VdSwitch } from '@vadem/ui/switch';
import { VD_TABS } from '@vadem/ui/tabs';
import { VD_TIMELINE } from '@vadem/ui/timeline';
import { VdToaster, VdToasterOutlet } from '@vadem/ui/toast';
import { VdTooltip } from '@vadem/ui/tooltip';
import { CATALOG, COPY, type Lang } from './copy';
import { highlight } from './highlight';

const DEFAULT_HUE = 151;

const ACCENT_PRESETS = [
  { key: 'forest', hue: 151 },
  { key: 'teal', hue: 182 },
  { key: 'cobalt', hue: 252 },
  { key: 'amber', hue: 68 },
  { key: 'crimson', hue: 19 },
] as const;

const SURFACE_SWATCHES = [
  { label: 'bg', token: '--vd-color-bg' },
  { label: 'surface', token: '--vd-color-surface' },
  { label: 'raised', token: '--vd-color-surface-raised' },
  { label: 'overlay', token: '--vd-color-surface-overlay' },
] as const;

const SEMANTIC_SWATCHES = [
  { label: 'accent', token: '--vd-color-action' },
  { label: 'success', token: '--vd-color-success' },
  { label: 'warning', token: '--vd-color-warning' },
  { label: 'danger', token: '--vd-color-danger' },
  { label: 'info', token: '--vd-color-info' },
] as const;

const CHART_VALUES = [42, 58, 51, 74, 68, 49, 63];

const TEMPLATE_SAMPLE = `<button vdButton variant="primary"
        [loading]="saving()">
  Deploy
</button>

<label vdChoice>
  <input type="checkbox" vdSwitch
         [(ngModel)]="previews" />
  Preview deployments
</label>`;

/** What the directives above render while saving() is true. */
const DOM_SAMPLE = `<button class="vd-button" type="button"
        data-variant="primary" data-size="md"
        data-loading aria-busy="true"
        aria-disabled="true">
  <span class="vd-button__label">Deploy</span>
  <span class="vd-button__spinner"
        aria-hidden="true">…</span>
</button>

<label class="vd-choice">
  <input type="checkbox" class="vd-switch"
         role="switch" />
  Preview deployments
</label>`;

@Component({
  selector: 'site-landing',
  imports: [
    NgTemplateOutlet,
    RouterLink,
    VdBadge,
    VdBarChart,
    VdButton,
    VdCard,
    VdChoice,
    VdCopyButton,
    VD_DIALOG,
    VdField,
    VdIcon,
    VdInput,
    VdMultiSelect,
    VdOption,
    VdPopover,
    VdPopoverTrigger,
    VdSegment,
    VdSegmented,
    VdSelect,
    VdSlider,
    VdStat,
    VdSwitch,
    VD_TABS,
    VD_TIMELINE,
    VdToasterOutlet,
    VdTooltip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './landing.html',
  styleUrl: './landing.css',
})
export default class Landing {
  /** From route data. */
  readonly lang = input<Lang>('en');

  private readonly toaster = inject(VdToaster);
  private readonly destroyRef = inject(DestroyRef);
  private deployTimer: ReturnType<typeof setTimeout> | null = null;
  private appliedTheme: 'dark' | 'light' | null = null;

  protected readonly accentPresets = ACCENT_PRESETS;
  protected readonly surfaceSwatches = SURFACE_SWATCHES;
  protected readonly semanticSwatches = SEMANTIC_SWATCHES;

  protected readonly t = computed(() => COPY[this.lang()]);
  protected readonly otherLang = computed<Lang>(() => (this.lang() === 'en' ? 'uk' : 'en'));
  protected readonly otherLangLink = computed(() => (this.lang() === 'en' ? '/uk' : '/'));
  protected readonly groups = computed(() =>
    (Object.keys(CATALOG) as (keyof typeof CATALOG)[]).map((key) => ({
      key,
      title: this.t().catalog.groups[key],
      items: CATALOG[key],
    })),
  );
  /** A row such as `Badge & Card` names two components. */
  protected readonly componentCount = Object.values(CATALOG)
    .flat()
    .flatMap(({ name }) => name.split(' & ')).length;
  protected readonly githubUrl = 'https://github.com/Demchuk12/vadem-ui-angular';
  protected readonly npmUrl = 'https://www.npmjs.com/package/@vadem/ui';
  protected readonly galleryUrl = isDevMode()
    ? 'http://localhost:4200/'
    : new URL('gallery/', inject(DOCUMENT).baseURI).href;
  protected readonly templateLines = highlight(TEMPLATE_SAMPLE);
  protected readonly domLines = highlight(DOM_SAMPLE);

  protected readonly hue = signal(DEFAULT_HUE);
  protected readonly theme = signal<'dark' | 'light'>('dark');
  protected readonly region = signal<string | null>('eu');
  protected readonly previews = signal(true);
  protected readonly deployState = signal<'ready' | 'deploying' | 'deployed'>('ready');

  protected readonly showcaseTab = signal('forms');
  protected readonly showcaseEnv = signal<string | null>('prod');
  protected readonly showcaseCities = signal<string[]>(['kyiv', 'lviv']);
  protected readonly showcaseTag = signal(`v${VD_VERSION}`);

  protected readonly chartSeries = computed(() => [
    { name: this.t().showcase.data.chartSeries, values: CHART_VALUES },
  ]);

  protected readonly installCmd = 'ng add @vadem/ui';
  protected readonly hueSnippet = computed(() => `:root {\n  --vd-hue-accent: ${this.hue()};\n}`);
  protected readonly localeSnippet = `import {
  provideVdLocale,
  vdLocaleUk,
} from '@vadem/ui/locale';

providers: [
  provideVdLocale(vdLocaleUk),
]`;

  constructor() {
    const doc = inject(DOCUMENT);
    const title = inject(Title);
    const meta = inject(Meta);
    effect(() => {
      const root = doc.documentElement;
      const nextTheme = this.theme();
      root.lang = this.lang();
      this.applyTheme(doc, root, nextTheme);
      root.style.setProperty('--vd-hue-accent', String(this.hue()));
      title.setTitle(this.t().title);
      meta.updateTag({ name: 'description', content: this.t().description });
    });
    this.destroyRef.onDestroy(() => {
      if (this.deployTimer) clearTimeout(this.deployTimer);
    });
  }

  private applyTheme(doc: Document, root: HTMLElement, nextTheme: 'dark' | 'light'): void {
    const previous = this.appliedTheme;
    this.appliedTheme = nextTheme;
    if (previous === null || previous === nextTheme) {
      root.dataset['theme'] = nextTheme;
      return;
    }
    const reduced =
      doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const startViewTransition = (
      doc as Document & {
        startViewTransition?: (update: () => void) => { finished: Promise<void> };
      }
    ).startViewTransition?.bind(doc);

    if (reduced || !startViewTransition) {
      root.dataset['theme'] = nextTheme;
      return;
    }
    root.dataset['themeTransition'] = '';
    const transition = startViewTransition(() => {
      root.dataset['theme'] = nextTheme;
    });
    transition.finished.finally(() => {
      delete root.dataset['themeTransition'];
    });
  }

  protected selectPreset(hue: number): void {
    this.hue.set(hue);
  }

  protected deploy(): void {
    if (this.deployState() === 'deploying') return;
    this.deployState.set('deploying');
    if (this.deployTimer) clearTimeout(this.deployTimer);
    this.deployTimer = setTimeout(() => {
      this.deployState.set('deployed');
      this.deployTimer = null;
      this.toaster.show({
        title: this.t().specimen.deployedToast,
        description: this.t().specimen.deployedToastDesc,
        variant: 'success',
        action: {
          label: this.t().specimen.undo,
          onClick: () => this.deployState.set('ready'),
        },
      });
    }, 550);
  }

  protected resetSpecimen(): void {
    if (this.deployTimer) {
      clearTimeout(this.deployTimer);
      this.deployTimer = null;
    }
    this.region.set('eu');
    this.previews.set(true);
    this.hue.set(DEFAULT_HUE);
    this.deployState.set('ready');
  }

  protected triggerUndoToast(): void {
    const copy = this.t().showcase.overlays;
    this.toaster.show({
      title: copy.toastTitle,
      description: copy.toastDesc,
      variant: 'info',
      action: {
        label: this.t().specimen.undo,
        onClick: () => {
          this.toaster.show({ title: copy.toastRestored, variant: 'success' });
        },
      },
    });
  }

  protected onTagInput(event: Event): void {
    this.showcaseTag.set((event.target as HTMLInputElement).value);
  }

  protected setHue(event: Event): void {
    this.hue.set(Number((event.target as HTMLInputElement).value));
  }

  protected toggleTheme(): void {
    this.theme.update((t) => (t === 'dark' ? 'light' : 'dark'));
  }

  /** Splits copy on backticks; every odd part is code. */
  protected parts(text: string): string[] {
    return text.split('`');
  }

  protected galleryLink(route: string): string {
    return new URL(route, this.galleryUrl).href;
  }
}
