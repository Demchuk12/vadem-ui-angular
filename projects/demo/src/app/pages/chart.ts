import { workshopChoice } from './workshop-properties';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { VD_CARD } from '@vadem/ui/card';
import {
  VdBarChart,
  VdDonutChart,
  VdLineChart,
  VdSparkline,
  type VdChartPointClick,
} from '@vadem/ui/chart';
import { VdHeatmap, type VdHeatmapCellClick } from '@vadem/ui/heatmap';
import {
  VdScatterChart,
  type VdScatterPointClick,
  type VdScatterSeries,
} from '@vadem/ui/scatter-chart';
import { VdStat } from '@vadem/ui/stat';
import { DemoUkrainian } from '../shell/ukrainian';

const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
const WEEKS = Array.from({ length: 12 }, (_, i) => `Т${i + 1}`);
const HOURS_SHORT = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];
const HOURS_FULL = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);

@Component({
  selector: 'demo-chart',
  imports: [
    DemoUkrainian,
    VD_CARD,
    VdBarChart,
    VdDonutChart,
    VdHeatmap,
    VdLineChart,
    VdScatterChart,
    VdSparkline,
    VdStat,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="demo-page-head">
      <p class="vd-eyebrow">Components / Charts</p>
      <h1>Charts</h1>
      <p>
        Bar, line, donut and sparkline on SVG and tokens. Hover or tab into a chart and use the
        arrow keys; every chart has a data table. One series uses the accent, several the validated
        categorical palette in a fixed order.
      </p>
    </header>

    <section class="demo-section" aria-labelledby="chart-bars">
      <div class="demo-section__head">
        <h2 id="chart-bars">Bars</h2>
      </div>
      <div lang="uk" class="demo-chart-grid">
        <article vdCard>
          <vd-bar-chart
            [orientation]="exampleOrientation()"
            title="Запити до API"
            description="Тисячі запитів за день, останні 7 днів"
            categoryLabel="День"
            [categories]="days"
            [series]="[{ name: 'Запити, тис.', values: [4.2, 5.1, 4.6, 6.4, 5.9, 3.1, 2.4] }]"
          />
        </article>
        <article vdCard>
          <vd-bar-chart
            title="Збірки за статусом"
            description="Згруповані: два ряди поруч"
            [categories]="days"
            [series]="builds"
          />
        </article>
        <article vdCard>
          <vd-bar-chart
            title="Витрати на хмару"
            description="З накопиченням: частка від загального за місяць, ₴ тис."
            [categories]="['Лип', 'Сер', 'Вер', 'Жов']"
            [series]="costs"
            stacked
          />
        </article>
        <article vdCard>
          <vd-bar-chart
            title="Найповільніші сервіси"
            description="Горизонтальні для довгих назв; p95, мс"
            orientation="horizontal"
            [height]="260"
            [categories]="services"
            [series]="[{ name: 'p95, мс', values: [842, 615, 498, 377, 214] }]"
          />
        </article>
      </div>
    </section>

    <section class="demo-section" aria-labelledby="chart-lines">
      <div class="demo-section__head">
        <h2 id="chart-lines">Lines</h2>
      </div>
      <div lang="uk" class="demo-chart-grid">
        <article vdCard>
          <vd-line-chart
            title="Активні користувачі"
            description="Один ряд: лінія з легкою заливкою"
            [categories]="weeks"
            [series]="[{ name: 'Користувачі', values: users }]"
          />
        </article>
        <article vdCard>
          <vd-line-chart
            title="Час відповіді за регіонами"
            description="Кілька рядів: легенда та підписи на кінцях; пропуск даних — розрив"
            [categories]="weeks"
            [series]="latency"
            [format]="ms"
          />
        </article>
        <article vdCard>
          <vd-line-chart
            title="Пульс за тренування"
            description="Вісь за даними (zero=false) і проміжки: підходи в accent, відпочинок нейтральний"
            [zero]="false"
            [ranges]="workoutRanges"
            [categories]="workoutMinutes"
            [series]="[{ name: 'Пульс', values: heartRate }]"
            [format]="bpm"
          />
        </article>
      </div>
    </section>

    <section class="demo-section" aria-labelledby="chart-donut">
      <div class="demo-section__head">
        <h2 id="chart-donut">Donut</h2>
        <p>
          Part-to-whole of one total, read through its list: every part with value and share,
          largest first. The ring shows proportions only; hover a slice or a row to pair them. Past
          six parts the smallest merge into a neutral “Інше” category.
        </p>
      </div>
      <div lang="uk" class="demo-chart-grid">
        <article vdCard>
          <vd-donut-chart
            title="Витрати за грудень"
            description="За категоріями, ₴"
            totalLabel="Витрачено"
            otherLabel="Інше"
            [categories]="spendingCategories"
            [values]="spending"
            [format]="uah"
          />
        </article>
        <article vdCard class="demo-chart-wide">
          <vd-donut-chart
            title="Витрати за листопад"
            description="Широка картка: кільце й список поруч"
            totalLabel="Витрачено"
            otherLabel="Інше"
            [categories]="spendingCategories"
            [values]="spending"
            [format]="uah"
          />
        </article>
        <article vdCard>
          <vd-donut-chart
            title="Конверти"
            description="Кольори частин — ті самі, що на картках"
            [categories]="['Продукти', 'Комуналка', 'Транспорт']"
            [values]="[6200, 4100, 1800]"
            [colors]="[
              'var(--vd-color-chart-6)',
              'var(--vd-color-chart-7)',
              'var(--vd-color-chart-4)',
            ]"
            [format]="uah"
          />
        </article>
        <article vdCard>
          <vd-donut-chart
            title="Надходження"
            description="Одна частина займає все коло"
            [categories]="['Зарплата']"
            [values]="[52000]"
            [format]="uah"
          />
        </article>
      </div>
    </section>

    <section class="demo-section" aria-labelledby="chart-spark">
      <div class="demo-section__head">
        <h2 id="chart-spark">Sparklines in stats</h2>
        <p>
          Trend in muted ink, the current period in the accent. Read as one image with a summary.
        </p>
      </div>
      <div lang="uk" class="demo-chart-stats">
        <article vdCard>
          <vd-stat label="Дохід" value="₴ 48 920" delta="+12,4%" caption="за тиждень">
            <vd-sparkline label="Дохід за 12 тижнів, ₴ тис." [values]="revenue" />
          </vd-stat>
        </article>
        <article vdCard>
          <vd-stat
            label="Помилки 5xx"
            value="0,21%"
            delta="−0,05"
            trend="down"
            sentiment="positive"
          >
            <vd-sparkline label="Частка помилок за 12 тижнів, %" [values]="errors" />
          </vd-stat>
        </article>
      </div>
    </section>

    <section class="demo-section" aria-labelledby="chart-rtl">
      <div class="demo-section__head">
        <h2 id="chart-rtl">RTL</h2>
        <p>The plot keeps its left-to-right axis like numbers; text around it follows the page.</p>
      </div>
      <article vdCard dir="rtl" lang="ar">
        <vd-bar-chart
          title="الطلبات اليومية"
          description="آخر 7 أيام"
          [categories]="['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة']"
          [series]="[
            { name: 'الويب', values: [120, 180, 160, 210, 190, 90, 70] },
            { name: 'الجوال', values: [80, 95, 110, 130, 120, 140, 100] },
          ]"
        />
      </article>
    </section>

    <section class="demo-section" aria-labelledby="chart-interactive">
      <div class="demo-section__head">
        <h2 id="chart-interactive">Interactive points (experimental)</h2>
        <p>
          Opt in with <code>interactive</code>: pointer cursor, clickable marks, button semantics
          for assistive technology and Enter/Space activation. Merged donut remainders stay
          non-interactive.
        </p>
      </div>
      <p
        lang="uk"
        class="demo-chart-status"
        role="status"
        aria-live="polite"
        data-testid="chart-selection"
      >
        {{ selectionStatus() }}
      </p>
      <div lang="uk" class="demo-chart-grid">
        <article vdCard>
          <vd-bar-chart
            title="Інтерактивні збірки"
            description="Клацніть стовпчик або натисніть Enter на категорії"
            interactive
            [categories]="days"
            [series]="builds"
            (pointClick)="onBarClick($event)"
          />
        </article>
        <article vdCard>
          <vd-line-chart
            title="Інтерактивна затримка"
            description="Клацніть точку ряду або смугу категорії"
            interactive
            [categories]="weeks"
            [series]="latency"
            [format]="ms"
            (pointClick)="onLineClick($event)"
          />
        </article>
        <article vdCard class="demo-chart-wide">
          <vd-donut-chart
            title="Інтерактивні витрати"
            description="Кільце реагує на вказівник, список містить кнопки; «Інше» не клікається"
            totalLabel="Витрачено"
            otherLabel="Інше"
            interactive
            [categories]="spendingCategories"
            [values]="spending"
            [format]="uah"
            (pointClick)="onDonutClick($event)"
          />
        </article>
      </div>
    </section>

    <section class="demo-section" aria-labelledby="chart-heatmap">
      <div class="demo-section__head">
        <h2 id="chart-heatmap">Heatmap (experimental)</h2>
        <p>
          Five monotonic accent steps over the surface, outlined empty cells for missing data, 2D
          arrow navigation, Home/End and Ctrl+Home/End. Dense matrices scroll inside their own plot
          only when cells would fall below 16px.
        </p>
      </div>
      <p
        lang="uk"
        class="demo-chart-status"
        role="status"
        aria-live="polite"
        data-testid="heatmap-selection"
      >
        {{ heatmapStatus() }}
      </p>
      <div lang="uk" class="demo-chart-grid">
        <article vdCard>
          <vd-heatmap
            title="Активність API за змінами"
            description="Середня кількість запитів за хвилину; порожні клітинки — техобслуговування"
            interactive
            [rows]="heatmapDays"
            [columns]="hoursShort"
            [values]="heatmapValues"
            (cellClick)="onHeatmapClick($event)"
          />
        </article>
        <article vdCard>
          <vd-heatmap
            title="Добове навантаження (24 години)"
            description="На вузькому екрані прокручується всередині графіка, коли клітинки менші за 16px"
            [rows]="heatmapDays"
            [columns]="hoursFull"
            [values]="heatmapHourly"
          />
        </article>
      </div>
    </section>

    <section class="demo-section" aria-labelledby="chart-scatter">
      <div class="demo-section__head">
        <h2 id="chart-scatter">Scatter chart (experimental)</h2>
        <p>
          Two linear axes with nice ticks (not forced to zero). Series differ by both palette slot
          and marker shape (circle, square, triangle, diamond). Hover within 24px or move along
          points ordered by x then y with the arrow keys.
        </p>
      </div>
      <p
        lang="uk"
        class="demo-chart-status"
        role="status"
        aria-live="polite"
        data-testid="scatter-selection"
      >
        {{ scatterStatus() }}
      </p>
      <div lang="uk" class="demo-chart-grid">
        <article vdCard>
          <vd-scatter-chart
            title="Затримка та доступність вузлів"
            description="Чотири регіони: колір і форма маркера"
            xLabel="Затримка, мс"
            yLabel="Доступність, %"
            interactive
            [series]="scatterSeries"
            [xFormat]="ms"
            [yFormat]="pct"
            (pointClick)="onScatterClick($event)"
          />
        </article>
        <article vdCard>
          <vd-scatter-chart
            title="Розмір бандла й час збірки"
            description="Один ряд в акценті без інтерактивності"
            xLabel="Розмір, КБ"
            yLabel="Збірка, с"
            [series]="singleScatter"
          />
        </article>
      </div>
    </section>
  `,
  styles: `
    .demo-chart-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr));
      gap: var(--vd-space-4);
    }
    .demo-chart-wide {
      grid-column: 1 / -1;
    }
    .demo-chart-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
      gap: var(--vd-space-4);
    }
    .demo-chart-status {
      margin: 0 0 var(--vd-space-3);
      color: var(--vd-color-text-muted);
      font-size: var(--vd-text-sm);
    }
  `,
})
export default class ChartPage {
  protected readonly days = DAYS;
  protected readonly weeks = WEEKS;
  protected readonly services = [
    'Платіжний шлюз (ПриватБанк, monobank)',
    'Пошук по каталогу',
    'Генерація PDF-рахунків',
    'Авторизація',
    'Сповіщення',
  ];
  protected readonly builds = [
    { name: 'Успішні', values: [42, 51, 38, 60, 55, 12, 8] },
    { name: 'З помилками', values: [3, 6, 2, 9, 4, 1, 0] },
  ];
  protected readonly costs = [
    { name: 'Обчислення', values: [62, 64, 71, 69] },
    { name: 'Сховище', values: [21, 23, 24, 26] },
    { name: 'Трафік', values: [14, 18, 15, 22] },
  ];
  protected readonly users = [
    6100, 6400, 6250, 6900, 7300, 7150, 7600, 8100, 7900, 8400, 8700, 8920,
  ];
  protected readonly latency = [
    { name: 'Київ', values: [182, 175, 190, 168, 160, 172, 158, 150, 162, 149, 141, 138] },
    { name: 'Варшава', values: [210, 205, 220, 214, null, null, 198, 190, 201, 188, 180, 176] },
    { name: 'Франкфурт', values: [240, 236, 228, 232, 225, 219, 230, 221, 215, 212, 208, 202] },
  ];
  protected readonly revenue = [31, 33, 32, 36, 38, 37, 41, 40, 43, 45, 44, 48.9];
  protected readonly errors = [
    0.42, 0.39, 0.4, 0.35, 0.33, 0.36, 0.3, 0.28, 0.27, 0.25, 0.26, 0.21,
  ];
  protected readonly ms = (v: number) => `${new Intl.NumberFormat('uk').format(v)} мс`;
  protected readonly workoutMinutes = Array.from({ length: 13 }, (_, i) => `${i * 2} хв`);
  protected readonly heartRate = [94, 138, 112, 99, 141, 117, 101, 144, 119, 103, 146, 121, 98];
  protected readonly workoutRanges = [
    { from: 0, to: 1, label: 'Підхід 1', tone: 'accent' },
    { from: 1, to: 3, label: 'Відпочинок' },
    { from: 3, to: 4, label: 'Підхід 2', tone: 'accent' },
    { from: 4, to: 6, label: 'Відпочинок' },
    { from: 6, to: 7, label: 'Підхід 3', tone: 'accent' },
    { from: 7, to: 9, label: 'Відпочинок' },
    { from: 9, to: 10, label: 'Підхід 4', tone: 'accent' },
  ];
  protected readonly spendingCategories = [
    'Продукти',
    'Комуналка',
    'Транспорт',
    'Кафе й ресторани',
    "Здоров'я",
    'Розваги',
    'Подарунки',
    'Підписки',
  ];
  protected readonly spending = [12840, 4310, 2650, 3120, 1480, 960, 700, 349];
  protected readonly uah = (v: number) =>
    `${new Intl.NumberFormat('uk', { maximumFractionDigits: 0 }).format(v)} ₴`;
  protected readonly bpm = (v: number) => `${new Intl.NumberFormat('uk').format(v)} уд/хв`;
  protected readonly pct = (v: number) => `${new Intl.NumberFormat('uk').format(v)}%`;

  protected readonly heatmapDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'];
  protected readonly hoursShort = HOURS_SHORT;
  protected readonly hoursFull = HOURS_FULL;
  protected readonly heatmapValues: (number | null)[][] = [
    [12, null, 45, 78, 64, 30],
    [15, 22, 52, 92, 71, 34],
    [10, 18, 61, 88, null, 28],
    [14, 26, 58, 96, 82, 41],
    [9, 16, 49, 73, 55, 20],
  ];
  protected readonly heatmapHourly: (number | null)[][] = [0, 1, 2, 3, 4].map((day) =>
    HOURS_FULL.map((_, hour) =>
      hour === 3 && day === 2
        ? null
        : Math.round(12 + Math.sin(((hour - 6) / 24) * Math.PI * 2) * 35 + day * 6 + 35),
    ),
  );

  protected readonly scatterSeries: VdScatterSeries[] = [
    {
      name: 'Київ',
      points: [
        { x: 118, y: 99.6, label: 'kyiv-1' },
        { x: 142, y: 99.3, label: 'kyiv-2' },
        { x: 165, y: 99.1, label: 'kyiv-3' },
      ],
    },
    {
      name: 'Варшава',
      points: [
        { x: 132, y: 99.4, label: 'waw-1' },
        { x: 178, y: 98.9, label: 'waw-2' },
      ],
    },
    {
      name: 'Франкфурт',
      points: [
        { x: 154, y: 99.5, label: 'fra-1' },
        { x: 204, y: 98.7, label: 'fra-2' },
      ],
    },
    {
      name: 'Амстердам',
      points: [
        { x: 190, y: 99.2, label: 'ams-1' },
        { x: 226, y: 98.5, label: 'ams-2' },
      ],
    },
  ];
  protected readonly singleScatter: VdScatterSeries[] = [
    {
      name: 'Модулі',
      points: [
        { x: 4.2, y: 1.1, label: 'button' },
        { x: 8.6, y: 1.8, label: 'select' },
        { x: 12.4, y: 2.6, label: 'chart' },
        { x: 6.1, y: 1.4, label: 'dialog' },
      ],
    },
  ];

  protected readonly selectionStatus = signal('Оберіть точку на графіку або сектор кільця.');
  protected readonly heatmapStatus = signal('Оберіть клітинку теплової карти.');
  protected readonly scatterStatus = signal('Оберіть точку діаграми розсіювання.');

  protected onBarClick(event: VdChartPointClick): void {
    const series =
      event.seriesIndex === null ? 'уся категорія' : this.builds[event.seriesIndex]?.name;
    this.selectionStatus.set(
      `Стовпчики · ${event.category} (індекс ${event.categoryIndex}, ряд: ${series})`,
    );
  }

  protected onLineClick(event: VdChartPointClick): void {
    const series =
      event.seriesIndex === null ? 'уся категорія' : this.latency[event.seriesIndex]?.name;
    this.selectionStatus.set(
      `Лінії · ${event.category} (індекс ${event.categoryIndex}, ряд: ${series})`,
    );
  }

  protected onDonutClick(event: VdChartPointClick): void {
    this.selectionStatus.set(`Кільце · ${event.category} (індекс ${event.categoryIndex})`);
  }

  protected onHeatmapClick(event: VdHeatmapCellClick): void {
    const row = this.heatmapDays[event.row];
    const col = this.hoursShort[event.column];
    const value = event.value === null ? '—' : String(event.value);
    this.heatmapStatus.set(`Клітинка · ${row}, ${col}: ${value}`);
  }

  protected onScatterClick(event: VdScatterPointClick): void {
    const s = this.scatterSeries[event.seriesIndex];
    const p = s?.points[event.pointIndex];
    if (!s || !p) return;
    this.scatterStatus.set(
      `Точка · ${s.name}${p.label ? ' / ' + p.label : ''} (${event.seriesIndex}:${event.pointIndex})`,
    );
  }

  protected readonly exampleOrientation = signal<'vertical' | 'horizontal'>('vertical');

  readonly workshopProperties = [
    workshopChoice('Chart orientation', this.exampleOrientation, ['vertical', 'horizontal']),
  ];
}
