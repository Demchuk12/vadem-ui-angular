import { ChangeDetectionStrategy, Component } from '@angular/core';
import { VD_HOVER_CARD } from '@vadem/ui/hover-card';
import { VdAvatar } from '@vadem/ui/avatar';

@Component({
  imports: [VD_HOVER_CARD, VdAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="demo-page-head">
      <h1>Hover card</h1>
      <p>
        Наведіть вказівник або перейдіть до посилання клавішею Tab. На сенсорному екрані дотик
        одразу відкриває сторінку.
      </p>
    </header>
    <section class="demo-section" aria-labelledby="author">
      <div class="demo-section__head"><h2 id="author">Авторка серії</h2></div>
      <div class="demo-panel" lang="uk">
        <a href="gallery" [vdHoverCardTrigger]="profile">Олена Коваль</a>
        <div vdHoverCard #profile="vdHoverCard">
          <div class="demo-row"><vd-avatar name="Олена Коваль" /><strong>Олена Коваль</strong></div>
          <p>Ілюстраторка зі Львова. Працює над серією «Карпати в різні пори року».</p>
          <a href="gallery">Переглянути роботи</a>
        </div>
      </div>
    </section>
    <section class="demo-section" aria-labelledby="works">
      <div class="demo-section__head"><h2 id="works">Розташування картки</h2></div>
      <div class="demo-panel demo-row">
        @for (side of sides; track side) {
          <a href="gallery" [vdHoverCardTrigger]="work">{{ side }}</a>
          <div vdHoverCard [placement]="side" #work="vdHoverCard">
            <strong>Карпати</strong>
            <p>Серія гірських пейзажів, 2026</p>
          </div>
        }
      </div>
      <div dir="rtl" lang="ar" class="demo-panel">
        <a href="gallery" [vdHoverCardTrigger]="rtl">معرض الصور</a>
        <div vdHoverCard #rtl="vdHoverCard">
          <strong>جبال الكاربات</strong>
          <p>مناظر طبيعية في الفصول الأربعة</p>
        </div>
      </div>
    </section>
  `,
  styles: `
    .demo-row {
      display: flex;
      align-items: center;
      gap: var(--vd-space-3);
    }
  `,
})
export default class HoverCardPage {
  protected readonly sides = ['top', 'bottom', 'start', 'end'] as const;
}
