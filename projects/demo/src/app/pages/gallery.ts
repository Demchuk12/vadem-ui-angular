import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { VdGallery } from '@vadem/ui/gallery';
import { vdLocaleProvider, vdLocaleUk } from '@vadem/ui/locale';

function landscape(sky: string, ridge: string, forest: string, x: number) {
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
      <rect width="900" height="600" fill="${sky}"/>
      <circle cx="${x}" cy="165" r="78" fill="#fff1c6"/>
      <path fill="${ridge}" d="M0 300 200 140 380 320 610 100 900 390V600H0Z"/>
      <path fill="#fff" opacity=".8" d="m510 196 100-96 100 100-70-30-26 28-38-31Z"/>
      <path fill="${forest}" d="M0 370 Q220 290 450 430T900 310V600H0Z"/>
      <path fill="#102936" opacity=".7" d="M0 470 Q220 610 530 430T900 400V600H0Z"/>
    </svg>`,
    )
  );
}

@Component({
  imports: [VdGallery],
  providers: [vdLocaleProvider(vdLocaleUk)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="demo-page-head">
      <h1>Gallery</h1>
      <p>
        Відкрийте ілюстрацію. Гортайте стрілками або проведіть пальцем по зображенню. Esc поверне до
        останньої мініатюри.
      </p>
    </header>
    <section class="demo-section" aria-labelledby="mountains">
      <div class="demo-section__head">
        <h2 id="mountains">Карпати в різні пори року</h2>
        <p>Олена Коваль · 2026</p>
      </div>
      <vd-gallery [items]="items" [(index)]="index" />
    </section>
    <section class="demo-section" dir="rtl" aria-labelledby="reverse">
      <div class="demo-section__head">
        <h2 id="reverse">Справа наліво</h2>
        <p>Останнє зображення пошкоджене. Попередні роботи залишаються доступними.</p>
      </div>
      <vd-gallery [items]="reverse" />
    </section>
  `,
})
export default class GalleryPage {
  protected readonly index = signal<number | null>(null);
  protected readonly items = [
    {
      src: landscape('#aadad9', '#70969c', '#367665', 345),
      alt: 'Зелені пагорби під блакитним небом',
      caption: 'Весна на полонині',
    },
    {
      src: landscape('#ffd79e', '#c47f68', '#537254', 480),
      alt: 'Тепле сонце над лісом',
      caption: 'Літній вечір на Чорногірському хребті',
    },
    {
      src: landscape('#efa487', '#aa5750', '#733d43', 105),
      alt: 'Багряні схили на світанку',
      caption: 'Жовтень',
    },
    {
      src: landscape('#596693', '#354568', '#1b3154', 780),
      alt: 'Місяць над засніженою вершиною',
      caption: 'Зимова ніч',
    },
  ];
  protected readonly reverse = [
    this.items[3],
    this.items[2],
    {
      src: 'data:image/png;base64,AAAA',
      thumbnail: this.items[0].src,
      alt: 'Весняний пейзаж',
      caption: 'Пошкоджений оригінал',
    },
  ];
}
