import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vdLocaleProvider, vdLocaleUk } from '@vadem/ui/locale';
import { vi } from 'vitest';
import { VdScatterChart } from './scatter-chart';
import type { VdScatterPointClick, VdScatterSeries } from './core/scatter';

@Component({
  imports: [VdScatterChart],
  providers: [vdLocaleProvider(vdLocaleUk)],
  template: `
    <vd-scatter-chart
      title="Затримка і надійність"
      description="За регіонами"
      xLabel="Затримка, мс"
      yLabel="Успішність, %"
      [series]="series"
      [interactive]="interactive()"
      (pointClick)="clicks.push($event)"
    />
  `,
})
class Host {
  readonly series: VdScatterSeries[] = [
    {
      name: 'Київ',
      points: [
        { x: 180, y: 99.1, label: 'edge-1' },
        { x: 120, y: 99.7, label: 'edge-2' },
      ],
    },
    {
      name: 'Варшава',
      points: [{ x: 140, y: 98.8, label: 'waw-1' }],
    },
  ];
  readonly interactive = signal(false);
  readonly clicks: VdScatterPointClick[] = [];
}

describe('VdScatterChart', () => {
  it('renders distinct marker shapes, x-then-y keyboard order, and data table toggle', async () => {
    const width = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(400);
    try {
      const fixture = TestBed.createComponent(Host);
      await fixture.whenStable();
      const host = (fixture.nativeElement as HTMLElement).querySelector('vd-scatter-chart')!;

      expect(host.hasAttribute('title')).toBe(false);
      expect(host.querySelectorAll('.vd-chart__legend-item')).toHaveLength(2);

      const shapes = [...host.querySelectorAll('.vd-scatter__point')].map((p) =>
        p.getAttribute('data-shape'),
      );
      // Ordered by x: 120 (series 0 -> circle), 140 (series 1 -> square), 180 (series 0 -> circle).
      expect(shapes).toEqual(['circle', 'square', 'circle']);

      const hits = host.querySelectorAll<SVGCircleElement>('.vd-scatter__hit');
      expect(hits).toHaveLength(3);
      expect(host.querySelectorAll('.vd-scatter__hit[tabindex="0"]')).toHaveLength(1);
      expect(hits[0].getAttribute('role')).toBe('img');
      expect(hits[0].getAttribute('aria-label')).toContain('edge-2');
      expect(hits[1].getAttribute('aria-label')).toContain('waw-1');
      expect(hits[2].getAttribute('aria-label')).toContain('edge-1');

      const toggle = host.querySelector<HTMLButtonElement>('.vd-chart__table-toggle')!;
      toggle.click();
      await fixture.whenStable();
      const headers = [...host.querySelectorAll('thead th')].map((th) => th.textContent?.trim());
      expect(headers).toEqual(['Ряд', 'Точка', 'Затримка, мс', 'Успішність, %']);
      expect(host.querySelectorAll('tbody tr')).toHaveLength(3);
    } finally {
      width.mockRestore();
    }
  });

  it('activates pointClick via keyboard and click only when interactive', async () => {
    const width = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(400);
    try {
      const fixture = TestBed.createComponent(Host);
      await fixture.whenStable();
      const host = (fixture.nativeElement as HTMLElement).querySelector('vd-scatter-chart')!;
      const firstHit = host.querySelector<SVGCircleElement>('.vd-scatter__hit')!;

      firstHit.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      expect(fixture.componentInstance.clicks).toEqual([]);

      fixture.componentInstance.interactive.set(true);
      await fixture.whenStable();
      expect(firstHit.getAttribute('role')).toBe('button');

      firstHit.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await fixture.whenStable();
      const secondHit = host.querySelectorAll<SVGCircleElement>('.vd-scatter__hit')[1];
      expect(secondHit.getAttribute('tabindex')).toBe('0');

      secondHit.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      firstHit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(fixture.componentInstance.clicks).toEqual([
        { seriesIndex: 1, pointIndex: 0 },
        { seriesIndex: 0, pointIndex: 1 },
      ]);
    } finally {
      width.mockRestore();
    }
  });
});
