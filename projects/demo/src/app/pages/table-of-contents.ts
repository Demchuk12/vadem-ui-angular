import { ChangeDetectionStrategy, Component } from '@angular/core';
import { VdTableOfContents } from '@vadem/ui/table-of-contents';
import { vdLocaleProvider, vdLocaleUk } from '@vadem/ui/locale';

@Component({
  imports: [VdTableOfContents],
  providers: [vdLocaleProvider(vdLocaleUk)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="demo-page-head">
      <h1>Table of contents</h1>
      <p>
        Оберіть розділ або прокрутіть путівник. Позначка в змісті показує, який розділ ви читаєте.
      </p>
    </header>
    <section class="demo-section" aria-labelledby="guide">
      <div class="demo-section__head"><h2 id="guide">Вихідні в Карпатах</h2></div>
      <div class="demo-grid">
        <vd-table-of-contents [items]="chapters" />
        <article tabindex="0" class="demo-panel demo-stack" aria-label="Путівник">
          @for (chapter of chapters; track chapter.id) {
            <div class="demo-stack">
              <h3 [id]="chapter.id">{{ chapter.label }}</h3>
              <p>{{ chapter.text }}</p>
            </div>
          }
        </article>
      </div>
    </section>
    <section class="demo-section" dir="rtl" lang="ar" aria-labelledby="arabic-guide">
      <h2 id="arabic-guide">دليل السفر</h2>
      <vd-table-of-contents label="محتويات الدليل" [items]="arabic" />
    </section>
  `,
  styles: `
    .demo-grid {
      --demo-min: 18rem;
    }
    article {
      block-size: calc(var(--vd-space-24) * 3);
      overflow: auto;
    }
    article > div:not(:last-child) {
      min-block-size: calc(var(--vd-space-24) * 2);
    }
    h3:target {
      scroll-margin-block: 0;
    }
  `,
})
export default class TableOfContentsPage {
  protected readonly chapters = [
    {
      id: 'trip',
      label: 'Маршрут',
      text: 'Почніть мандрівку в Яремчі. Від залізничної станції пройдіть до річки Прут.',
    },
    {
      id: 'trail',
      label: 'Стежка до водоспаду Пробій',
      level: 2,
      text: 'Стежка йде вздовж берега. З пішохідного мосту відкривається краєвид на пороги.',
    },
    {
      id: 'pause',
      label: 'Де перепочити',
      level: 3,
      text: 'Зупиніться на оглядовому майданчику біля мосту. Поряд є кав’ярня.',
    },
    { id: 'return', label: 'Дорога додому', text: 'Поверніться до вокзалу через центр міста.' },
  ] as const;
  protected readonly arabic = [
    { id: 'trip', label: 'المسار' },
    { id: 'trail', label: 'الطريق إلى الشلال', level: 2 },
    { id: 'return', label: 'العودة' },
  ] as const;
}
