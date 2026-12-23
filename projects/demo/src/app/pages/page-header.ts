import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { VdAvatar } from '@vadem/ui/avatar';
import { VdBadge } from '@vadem/ui/badge';
import { VdButton } from '@vadem/ui/button';
import { VdIcon } from '@vadem/ui/icon';
import { VD_PAGE_HEADER } from '@vadem/ui/page-header';

@Component({
  selector: 'demo-page-header',
  imports: [VD_PAGE_HEADER, VdAvatar, VdBadge, VdButton, VdIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .badges {
      display: flex;
      flex-wrap: wrap;
      gap: var(--vd-space-2);
    }
  `,
  template: `
    <header class="demo-page-head">
      <p class="vd-eyebrow">Components / Page header</p>
      <h1>Page header</h1>
      <p>Actions move below the heading as the available space narrows.</p>
    </header>
    <section class="demo-section" aria-labelledby="client">
      <div class="demo-section__head"><h2 id="client">Client record</h2></div>
      <div class="demo-panel" lang="uk">
        <header vdPageHeader>
          <span vdPageHeaderMedia><vd-avatar name="Марія Коваль" decorative /></span>
          <h3 vdPageHeaderTitle>Марія Коваль</h3>
          <div vdPageHeaderDescription class="badges">
            <span vdBadge variant="success" dot>Активна</span> <span vdBadge>ФОП</span>
          </div>
          <div vdPageHeaderActions>
            <button
              vdButton
              variant="secondary"
              [attr.aria-expanded]="details()"
              (click)="details.set(!details())"
            >
              Контакти
            </button>
            <a vdButton variant="primary" href="mailto:maria@example.com">Написати</a>
          </div>
        </header>
        @if (details()) {
          <p>maria&#64;example.com</p>
        }
      </div>
    </section>
    <section class="demo-section" aria-labelledby="icon">
      <div class="demo-section__head"><h2 id="icon">Icon and long title</h2></div>
      <header vdPageHeader class="demo-panel" lang="uk">
        <span vdPageHeaderMedia><vd-icon name="users" /></span>
        <h3 vdPageHeaderTitle>Клієнти відділу міжнародних перевезень</h3>
        <p vdPageHeaderDescription>128 активних клієнтів за останні 30 днів</p>
      </header>
    </section>
    <section class="demo-section" aria-labelledby="rtl">
      <div class="demo-section__head"><h2 id="rtl">Right to left</h2></div>
      <header vdPageHeader class="demo-panel" dir="rtl" lang="ar">
        <span vdPageHeaderMedia><vd-icon name="building" /></span>
        <h3 vdPageHeaderTitle>فروع الشركة</h3>
        <p vdPageHeaderDescription>١٢ فرعًا</p>
      </header>
    </section>
  `,
})
export default class PageHeaderPage {
  protected readonly details = signal(false);
}
