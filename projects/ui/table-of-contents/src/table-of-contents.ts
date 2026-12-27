import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { vdTexts } from '@vadem/ui/locale';
import { VdNavigationList, VdNavigationLink } from '@vadem/ui/navigation-list';
import { currentSection, scrollPort } from './core/section';

interface Heading {
  id: string;
  label: string;
  level?: 1 | 2 | 3;
}

@Component({
  selector: 'vd-table-of-contents',
  imports: [VdNavigationList, VdNavigationLink],
  host: {
    class: 'vd-table-of-contents',
    '(click)': 'refresh($event)',
    '(pointerover)': 'refresh($event)',
  },
  template: `
    <nav vdNavigationList [label]="t().label">
      <ol role="list">
        @for (item of links(); track item.id) {
          <li [attr.data-level]="item.level ?? 1">
            <a
              vdNavigationLink
              [href]="item.href"
              [attr.aria-current]="active() === item.id ? 'location' : null"
              ><span>{{ item.label }}</span></a
            >
          </li>
        }
      </ol>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class VdTableOfContents {
  readonly items = input.required<readonly Heading[]>();
  readonly label = input<string>();
  protected readonly t = vdTexts('tableOfContents', { label: this.label });
  protected readonly active = signal<string | null>(null);
  private readonly doc = inject(DOCUMENT);
  protected readonly links = computed(() => {
    const page = this.page();
    return this.items().map((item) => ({
      ...item,
      href: page + '#' + encodeURIComponent(item.id),
    }));
  });

  constructor() {
    afterRenderEffect((cleanup) => {
      const items = this.items();
      const view = this.doc.defaultView;
      if (!view) return;
      const measure = () => {
        const targets = items
          .map((item) => this.doc.getElementById(item.id))
          .filter((el) => el !== null);
        if (!targets.length) {
          this.active.set(null);
          return;
        }
        const port = scrollPort(targets[0]);
        const root = port === this.doc.scrollingElement || port === this.doc.documentElement;
        const top = root ? 0 : port.getBoundingClientRect().top + port.clientTop;
        const height = root ? view.innerHeight : port.clientHeight;
        const end = port.scrollTop > 0 && port.scrollTop + height >= port.scrollHeight - 1;
        this.active.set(
          currentSection(
            targets.map((el) => ({ id: el.id, top: el.getBoundingClientRect().top })),
            top + height / 5,
            end,
          ),
        );
      };
      measure();
      view.addEventListener('scroll', measure, { passive: true, capture: true });
      view.addEventListener('resize', measure);
      cleanup(() => {
        view.removeEventListener('scroll', measure, true);
        view.removeEventListener('resize', measure);
      });
    });
  }

  private page(): string {
    return this.doc.location?.href.split('#')[0] ?? '';
  }

  /** The query can change while the page stays; an outdated link would reload it. */
  protected refresh(event: Event): void {
    const link = (event.target as Element).closest('a');
    if (link) link.href = this.page() + link.hash;
  }
}
