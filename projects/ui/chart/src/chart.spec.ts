import { Component, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vdLocaleProvider, vdLocaleUk } from '@vadem/ui/locale';
import { vi } from 'vitest';
import { VdBarChart } from './bar-chart';
import { VdDonutChart } from './donut-chart';
import { VdLineChart } from './line-chart';
import { VdSparkline } from './sparkline';
import type { VdChartPointClick, VdChartSeries } from './core/chart-math';

@Component({
  imports: [VdBarChart, VdSparkline],
  providers: [vdLocaleProvider(vdLocaleUk)],
  template: `
    <vd-bar-chart title="Запити" [categories]="categories" [series]="series()" highlight="max" />
    <vd-sparkline label="Дохід" [values]="[10, 14, 12, 18]" />
  `,
})
class Host {
  readonly categories = ['Пн', 'Вт', 'Ср'];
  readonly series = signal<VdChartSeries[]>([{ name: 'Запити', values: [4, 9, null] }]);
}

@Component({
  imports: [VdLineChart],
  providers: [vdLocaleProvider(vdLocaleUk)],
  template: `
    <vd-line-chart
      title="Пульс"
      [zero]="false"
      [categories]="['0:00', '0:30', '1:00', '1:30']"
      [series]="[{ name: 'Пульс', values: [96, 140, 118, 101] }]"
      [ranges]="[{ from: 1, to: 2, label: 'Підхід 1', tone: 'effort' }]"
    />
  `,
})
class RangesHost {}

@Component({
  imports: [VdLineChart],
  template: `<vd-line-chart title="Load" [categories]="categories()" [series]="series()" />`,
})
class TimeHost {
  readonly categories = signal<string[]>([]);
  readonly series = computed(() => [{ name: 'Load', values: this.categories().map((_, i) => i) }]);
}

@Component({
  imports: [VdDonutChart],
  providers: [vdLocaleProvider(vdLocaleUk)],
  template: `
    <vd-donut-chart
      title="Витрати"
      [maxSlices]="3"
      [categories]="['Кава', 'Їжа', 'Таксі', 'Кіно', 'Нуль']"
      [values]="values()"
      [colors]="colors()"
    />
  `,
})
class DonutHost {
  readonly values = signal<(number | null)[]>([10, 50, 25, 15, 0]);
  readonly colors = signal<(string | null)[]>([]);
}

@Component({
  imports: [VdBarChart, VdLineChart, VdDonutChart],
  providers: [vdLocaleProvider(vdLocaleUk)],
  template: `
    <vd-bar-chart
      title="Збірки"
      [categories]="['Пн', 'Вт']"
      [series]="[
        { name: 'Успішні', values: [40, 80] },
        { name: 'З помилками', values: [10, 20] },
      ]"
      [interactive]="interactive()"
      (pointClick)="events.push($event)"
    />
    <vd-line-chart
      title="Затримка"
      [categories]="['Т1', 'Т2']"
      [series]="[
        { name: 'Київ', values: [100, 120] },
        { name: 'Варшава', values: [200, 180] },
      ]"
      [interactive]="interactive()"
      (pointClick)="lineEvents.push($event)"
    />
    <vd-donut-chart
      title="Витрати"
      [maxSlices]="3"
      [categories]="['Кава', 'Їжа', 'Таксі', 'Кіно']"
      [values]="[10, 50, 25, 15]"
      [interactive]="interactive()"
      (pointClick)="donutEvents.push($event)"
    />
  `,
})
class InteractiveHost {
  readonly interactive = signal(false);
  readonly events: VdChartPointClick[] = [];
  readonly lineEvents: VdChartPointClick[] = [];
  readonly donutEvents: VdChartPointClick[] = [];
}

describe('Charts', () => {
  it('names the figure, hides the legend for one series and offers a data table', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const chart = (fixture.nativeElement as HTMLElement).querySelector('vd-bar-chart')!;
    const figure = chart.querySelector('figure')!;
    const title = chart.querySelector('.vd-chart__title')!;
    expect(figure.getAttribute('aria-labelledby')).toBe(title.id);
    expect(chart.hasAttribute('title')).toBe(false);
    expect(chart.querySelector('.vd-chart__legend')).toBeNull();

    const toggle = chart.querySelector<HTMLButtonElement>('.vd-chart__table-toggle')!;
    expect(toggle.textContent?.trim()).toBe('Таблиця даних');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    const rows = [...chart.querySelectorAll('tbody tr')].map((r) =>
      [...r.children].map((c) => c.textContent?.trim()),
    );
    // Missing data is shown as a dash, never as zero.
    expect(rows).toEqual([
      ['Пн', '4'],
      ['Вт', '9'],
      ['Ср', '—'],
    ]);
    expect(chart.querySelector('thead th')?.textContent?.trim()).toBe('Категорія');
  });

  it('shows a legend for two or more series', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.series.set([
      { name: 'Успішні', values: [1, 2, 3] },
      { name: 'З помилками', values: [0, 1, 0] },
    ]);
    await fixture.whenStable();
    const items = (fixture.nativeElement as HTMLElement).querySelectorAll('.vd-chart__legend-item');
    expect([...items].map((i) => i.textContent?.trim())).toEqual(['Успішні', 'З помилками']);
  });

  it('summarises a sparkline as one image', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const svg = (fixture.nativeElement as HTMLElement).querySelector('vd-sparkline svg')!;
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe('Дохід: від 10 до 18, мінімум 10, максимум 18');
  });

  it('lists highlighted ranges in the data table', async () => {
    const fixture = TestBed.createComponent(RangesHost);
    await fixture.whenStable();
    const chart = (fixture.nativeElement as HTMLElement).querySelector('vd-line-chart')!;
    chart.querySelector<HTMLButtonElement>('.vd-chart__table-toggle')!.click();
    await fixture.whenStable();

    const head = [...chart.querySelectorAll('thead th')].map((c) => c.textContent?.trim());
    const rows = [...chart.querySelectorAll('tbody tr')].map((r) =>
      [...r.children].map((c) => c.textContent?.trim()),
    );
    expect(head).toEqual(['Категорія', 'Проміжок', 'Пульс']);
    expect(rows.map((r) => r[1])).toEqual(['—', 'Підхід 1', 'Підхід 1', '—']);
  });

  it('renders the final donut total and destroys without browser animation APIs', () => {
    vi.stubGlobal('cancelAnimationFrame', undefined);
    vi.stubGlobal('requestAnimationFrame', undefined);
    vi.stubGlobal('matchMedia', undefined);
    try {
      const fixture = TestBed.createComponent(DonutHost);
      fixture.detectChanges();
      const root = fixture.nativeElement as HTMLElement;
      expect(root.querySelector('.vd-donut__center')!.textContent).toContain('100');
      expect(() => fixture.destroy()).not.toThrow();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('donut: the list carries every part largest first, with value and share', async () => {
    const fixture = TestBed.createComponent(DonutHost);
    await fixture.whenStable();
    const chart = (fixture.nativeElement as HTMLElement).querySelector('vd-donut-chart')!;
    expect(chart.hasAttribute('title')).toBe(false);
    expect(chart.querySelector('figure')!.getAttribute('aria-labelledby')).toBe(
      chart.querySelector('.vd-chart__title')!.id,
    );
    expect(chart.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
    const rows = [...chart.querySelectorAll('.vd-donut__item')].map((li) =>
      li.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(rows).toEqual(['Їжа: 50, 50%', 'Таксі: 25, 25%', 'Інше: 25, 25%']);
    const slots = [...chart.querySelectorAll('.vd-donut__slice')].map((p) =>
      p.getAttribute('data-series'),
    );
    expect(slots).toEqual(['1', '2', 'rest']);
    expect(chart.querySelector('.vd-donut__center')!.textContent).toContain('Разом');
    expect(chart.querySelector('.vd-donut__center')!.textContent).toContain('100');

    (chart.querySelectorAll('.vd-donut__item')[1] as HTMLElement).dispatchEvent(
      new Event('pointerenter'),
    );
    await fixture.whenStable();
    const tooltip = chart.querySelector('.vd-donut__tooltip')!;
    expect(tooltip.getAttribute('aria-hidden')).toBe('true');
    expect(tooltip.textContent).toContain('Таксі');
    expect(tooltip.textContent).toContain('25%');
    expect(chart.querySelectorAll('.vd-donut__slice[data-muted]')).toHaveLength(2);
    expect(chart.querySelector('.vd-donut__slice[data-active]')!.getAttribute('style')).toContain(
      '--vd-donut-dx',
    );

    fixture.componentInstance.values.set([0, 0, 0, 0, 0]);
    await fixture.whenStable();
    expect(chart.querySelector('.vd-donut__list')).toBeNull();
    expect(chart.querySelector('.vd-donut__track')).not.toBeNull();
  });

  it.each([
    { px: 360, count: 24, label: (i: number) => `01:17:${10 + i} PM` },
    // The first label moves far enough here to reach the second one.
    { px: 800, count: 100, label: (i: number) => `2026-12-22 13:${10 + (i % 50)}:00` },
  ])(
    'line: long edge labels stay inside a $px px chart and clear of their neighbours',
    async ({ px, count, label }) => {
      const width = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(px);
      try {
        const fixture = TestBed.createComponent(TimeHost);
        const names = Array.from({ length: count }, (_, i) => label(i));
        fixture.componentInstance.categories.set(names);
        await fixture.whenStable();
        const labels = [
          ...(fixture.nativeElement as HTMLElement).querySelectorAll('.vd-chart__axis text'),
        ].filter((el) => el.textContent?.includes(':'));
        const half = (names[0].length * 7.4) / 2;
        const xs = labels.map((el) => Number(el.getAttribute('x')));
        expect(labels[0].textContent?.trim()).toBe(names[0]);
        expect(labels.at(-1)!.textContent?.trim()).toBe(names.at(-1));
        expect(xs.length).toBeGreaterThan(2);
        expect(xs[0]).toBeGreaterThanOrEqual(half);
        expect(xs.at(-1)).toBeLessThanOrEqual(px - half);
        xs.slice(1).forEach((x, i) => expect(x - xs[i]).toBeGreaterThanOrEqual(half * 2));
      } finally {
        width.mockRestore();
      }
    },
  );

  it('donut: a part keeps its own color after sorting; the rest and parts without one do not', async () => {
    const fixture = TestBed.createComponent(DonutHost);
    fixture.componentInstance.colors.set(['brown', 'green', null, 'red', 'blue']);
    await fixture.whenStable();
    const chart = (fixture.nativeElement as HTMLElement).querySelector('vd-donut-chart')!;
    for (const marks of ['.vd-donut__slice', '.vd-donut__item .vd-chart__key']) {
      const colors = [...chart.querySelectorAll<HTMLElement>(marks)].map((el) =>
        el.style.getPropertyValue('--vd-chart-series'),
      );
      expect(colors).toEqual(['green', '', '']);
    }
  });

  it('interactive: leaves roles and markup untouched when false, activates buttons and pointClick when true', async () => {
    const width = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(400);
    try {
      const fixture = TestBed.createComponent(InteractiveHost);
      await fixture.whenStable();
      const root = fixture.nativeElement as HTMLElement;
      const bar = root.querySelector('vd-bar-chart')!;
      const line = root.querySelector('vd-line-chart')!;
      const donut = root.querySelector('vd-donut-chart')!;

      expect(bar.hasAttribute('data-interactive')).toBe(false);
      expect(bar.querySelector('.vd-chart__hit')!.getAttribute('role')).toBe('img');
      expect(line.querySelector('.vd-chart__hit')!.getAttribute('role')).toBe('img');
      expect(donut.querySelectorAll('.vd-donut__button')).toHaveLength(0);

      bar
        .querySelector('.vd-chart__hit')!
        .dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      bar
        .querySelector('.vd-chart__hit')!
        .dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(fixture.componentInstance.events).toEqual([]);

      fixture.componentInstance.interactive.set(true);
      await fixture.whenStable();

      expect(bar.hasAttribute('data-interactive')).toBe(true);
      expect(bar.querySelector('.vd-chart__hit')!.getAttribute('role')).toBe('button');
      expect(line.querySelector('.vd-chart__hit')!.getAttribute('role')).toBe('button');

      bar
        .querySelectorAll('.vd-chart__hit')[1]
        .dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      line
        .querySelectorAll('.vd-chart__hit')[0]
        .dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      expect(fixture.componentInstance.events).toEqual([
        { categoryIndex: 1, seriesIndex: null, category: 'Вт' },
      ]);
      expect(fixture.componentInstance.lineEvents).toEqual([
        { categoryIndex: 0, seriesIndex: null, category: 'Т1' },
      ]);

      // Donut: 2 real buttons (Їжа = original index 1, Таксі = original index 2); Інше has no button.
      const buttons = donut.querySelectorAll<HTMLButtonElement>('.vd-donut__button');
      expect(buttons).toHaveLength(2);
      buttons[1].click();
      // Clicking the merged "Other" slice emits nothing and is not marked interactive.
      const slices = donut.querySelectorAll<SVGPathElement>('.vd-donut__slice');
      expect(slices[2].hasAttribute('data-interactive')).toBe(false);
      slices[2].dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(fixture.componentInstance.donutEvents).toEqual([
        { categoryIndex: 2, seriesIndex: null, category: 'Таксі' },
      ]);
    } finally {
      width.mockRestore();
    }
  });
});
