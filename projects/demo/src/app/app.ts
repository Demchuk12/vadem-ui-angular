import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { VD_VERSION } from '@vadem/ui';
import { VdButton } from '@vadem/ui/button';
import { VdField } from '@vadem/ui/field';
import { VdPopover, VdPopoverTrigger } from '@vadem/ui/popover';
import { VD_SEARCH_INPUT } from '@vadem/ui/search-input';
import { VdOption, VdSelect } from '@vadem/ui/select';
import { VdIcon } from '@vadem/ui/icon';
import { VdToasterOutlet } from '@vadem/ui/toast';
import { filter, map } from 'rxjs';
import { NAV } from './app.routes';
import { DemoDensity, DemoPreferences, DemoTheme } from './shell/preferences';

@Component({
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    VdIcon,
    VdToasterOutlet,
    VdButton,
    VdPopover,
    VdPopoverTrigger,
    VD_SEARCH_INPUT,
    VdField,
    VdOption,
    VdSelect,
  ],
  selector: 'demo-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly version = VD_VERSION;
  protected readonly prefs = inject(DemoPreferences);
  protected readonly query = signal('');
  protected readonly catalogOpen = signal(false);
  protected readonly groups = computed(() => {
    const terms = this.query().toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!terms.length) return NAV;
    return NAV.map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        const searchText = `${item.label} ${item.path} ${group.label}`.toLowerCase();
        return terms.every((term) => searchText.includes(term));
      }),
    })).filter((group) => group.items.length);
  });
  protected readonly resultCount = computed(() =>
    this.groups().reduce((count, group) => count + group.items.length, 0),
  );

  private readonly catalogToggle = viewChild('catalogToggle', {
    read: ElementRef<HTMLButtonElement>,
  });
  private readonly catalogSearch = viewChild<ElementRef<HTMLInputElement>>('catalogSearch');
  private readonly navLinks = viewChild<ElementRef<HTMLElement>>('navLinks');
  private readonly main = viewChild<ElementRef<HTMLElement>>('main');
  private readonly injector = inject(Injector);

  protected readonly themes: {
    value: DemoTheme;
    label: string;
    icon: 'moon' | 'sun' | 'monitor';
  }[] = [
    { value: 'dark', label: 'Dark', icon: 'moon' },
    { value: 'light', label: 'Light', icon: 'sun' },
    { value: 'auto', label: 'System', icon: 'monitor' },
  ];

  protected readonly densities: DemoDensity[] = ['compact', 'default', 'comfortable'];

  private readonly router = inject(Router);
  private navResizeObserver?: ResizeObserver;

  private readonly routeUrl = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects.split(/[?#]/)[0]),
    ),
    { initialValue: this.router.url },
  );

  /** Demo screens (`/screens/*`) are full apps: rendered without the gallery chrome. */
  protected readonly bare = computed(() => this.routeUrl().startsWith('/screens/'));
  protected readonly currentPage = computed(
    () =>
      NAV.flatMap((group) => group.items).find((item) => '/' + item.path === this.routeUrl())
        ?.label,
  );

  constructor() {
    const doc = inject(DOCUMENT);
    // The screens are whole Ukrainian apps; the gallery itself is English.
    effect(() => (doc.documentElement.lang = this.bare() ? 'uk' : 'en'));
    inject(DestroyRef).onDestroy(() => this.navResizeObserver?.disconnect());
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() =>
        afterNextRender(() => this.observeNavSize(doc), { injector: this.injector }),
      );
  }

  protected setQuery(value: string): void {
    this.query.set(value);
    const links = this.navLinks()?.nativeElement;
    if (links) links.scrollTop = 0;
  }

  protected toggleCatalog(): void {
    if (this.catalogOpen()) {
      this.closeCatalog();
      return;
    }

    this.catalogOpen.set(true);
    afterNextRender(() => this.catalogSearch()?.nativeElement.focus(), { injector: this.injector });
  }

  protected closeCatalog(event?: Event): void {
    const toggle = this.catalogToggle()?.nativeElement;
    if (!this.catalogOpen() || !toggle?.getClientRects().length) return;
    event?.preventDefault();
    this.catalogOpen.set(false);
    toggle.focus();
  }

  protected openFirstResult(event: Event): void {
    event.preventDefault();
    if (this.query().trim()) this.navLinks()?.nativeElement.querySelector('a')?.click();
  }

  protected onCatalogLink(event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    this.query.set('');
    this.catalogOpen.set(false);
    this.main()?.nativeElement.focus({ preventScroll: true });
  }

  /** Recenter after a breakpoint or text-size change; disconnect when the gallery unmounts. */
  private observeNavSize(doc: Document): void {
    this.navResizeObserver?.disconnect();
    const nav = doc.querySelector<HTMLElement>('.demo-nav__links');
    const Observer = doc.defaultView?.ResizeObserver;
    if (!nav || !Observer) return;
    this.navResizeObserver = new Observer(() => this.centerActiveLink(doc));
    this.navResizeObserver.observe(nav);
    const link = nav.querySelector('a.is-active');
    if (link) this.navResizeObserver.observe(link);
  }

  /**
   * Scroll only the nav itself. `scrollIntoView` would also move the page when a route's
   * active link sits outside the sidebar's visible area.
   */
  private centerActiveLink(doc: Document): void {
    const nav = doc.querySelector<HTMLElement>('.demo-nav__links');
    const link = nav?.querySelector<HTMLElement>('a.is-active');
    if (!nav || !link) return;
    const navBox = nav.getBoundingClientRect();
    const linkBox = link.getBoundingClientRect();
    const visibleBottom = Math.min(navBox.bottom, doc.documentElement.clientHeight);
    if (linkBox.top < navBox.top || linkBox.bottom > visibleBottom) {
      nav.scrollBy({ top: linkBox.top + linkBox.height / 2 - (navBox.top + visibleBottom) / 2 });
    }
  }

  protected onHue(event: Event): void {
    this.prefs.hue.set(Number((event.target as HTMLInputElement).value));
  }

  protected onDensity(value: string | null): void {
    const density = this.densities.find((item) => item === value);
    if (density) this.prefs.density.set(density);
  }

  protected toggleDir(): void {
    this.prefs.dir.update((d) => (d === 'ltr' ? 'rtl' : 'ltr'));
  }
}
