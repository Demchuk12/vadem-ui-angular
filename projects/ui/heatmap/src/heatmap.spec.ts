import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vdLocaleProvider, vdLocaleUk } from '@vadem/ui/locale';
import { vi } from 'vitest';
import { VdHeatmap } from './heatmap';
import type { VdHeatmapCellClick } from './core/heatmap';

@Component({
  imports: [VdHeatmap],
  providers: [vdLocaleProvider(vdLocaleUk)],
  template: `
    <vd-heatmap
      title="Навантаження за годинами"
      description="Запити за хвилину"
      [rows]="rows"
      [columns]="columns"
      [values]="values()"
      [interactive]="interactive()"
      (cellClick)="clicks.push($event)"
    />
  `,
})
class Host {
  readonly rows = ['Пн', 'Вт', 'Ср'];
  readonly columns = ['09:00', '12:00', '15:00'];
  readonly values = signal<(number | null)[][]>([
    [10, null, 50],
    [20, 30, 40],
    [15, 25, 35],
  ]);
  readonly interactive = signal(false);
  readonly clicks: VdHeatmapCellClick[] = [];
}

describe('VdHeatmap', () => {
  it('renders 5-step legend, accessible cell names, null dash, and data table toggle', async () => {
    const width = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(360);
    try {
      const fixture = TestBed.createComponent(Host);
      await fixture.whenStable();
      const root = fixture.nativeElement as HTMLElement;
      const host = root.querySelector('vd-heatmap')!;

      expect(host.hasAttribute('title')).toBe(false);
      expect(host.querySelectorAll('.vd-heatmap__legend .vd-heatmap__swatch')).toHaveLength(5);
      expect(host.querySelector('.vd-heatmap__legend')!.textContent).toContain('10');
      expect(host.querySelector('.vd-heatmap__legend')!.textContent).toContain('50');

      const hits = host.querySelectorAll<SVGRectElement>('.vd-heatmap__hit');
      expect(hits).toHaveLength(9);
      expect(host.querySelectorAll('.vd-heatmap__hit[tabindex="0"]')).toHaveLength(1);
      expect(hits[0].getAttribute('role')).toBe('img');
      expect(hits[0].getAttribute('aria-label')).toBe('Пн, 09:00: 10');
      expect(hits[1].getAttribute('aria-label')).toBe('Пн, 12:00: —');

      const emptyCells = host.querySelectorAll('.vd-heatmap__cell[data-empty]');
      expect(emptyCells).toHaveLength(1);

      // Equal values all map to step 3 (middle).
      fixture.componentInstance.values.set([
        [7, 7, 7],
        [7, 7, 7],
        [7, 7, 7],
      ]);
      await fixture.whenStable();
      const steps = [...host.querySelectorAll('.vd-heatmap__cell')].map((el) =>
        el.getAttribute('data-step'),
      );
      expect(steps.every((s) => s === '3')).toBe(true);

      // Table toggle reveals the full accessible table.
      const toggle = host.querySelector<HTMLButtonElement>('.vd-chart__table-toggle')!;
      expect(toggle.textContent?.trim()).toBe('Таблиця даних');
      toggle.click();
      await fixture.whenStable();
      expect(toggle.getAttribute('aria-pressed')).toBe('true');
      const headers = [...host.querySelectorAll('thead th')].map((th) => th.textContent?.trim());
      expect(headers).toEqual(['Рядок', '09:00', '12:00', '15:00']);
    } finally {
      width.mockRestore();
    }
  });

  it('supports 2D keyboard navigation and interactive cellClick', async () => {
    const width = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(360);
    try {
      const fixture = TestBed.createComponent(Host);
      fixture.componentInstance.interactive.set(true);
      await fixture.whenStable();
      const host = (fixture.nativeElement as HTMLElement).querySelector('vd-heatmap')!;
      const hit = (r: number, c: number) =>
        host.querySelector<SVGRectElement>(`.vd-heatmap__hit[data-row="${r}"][data-col="${c}"]`)!;

      expect(hit(0, 0).getAttribute('role')).toBe('button');
      hit(0, 0).dispatchEvent(new KeyboardEvent('keydown', { key: 'End', ctrlKey: true }));
      await fixture.whenStable();
      expect(hit(2, 2).getAttribute('tabindex')).toBe('0');

      hit(2, 2).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      hit(0, 1).dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(fixture.componentInstance.clicks).toEqual([
        { row: 2, column: 2, value: 35 },
        { row: 0, column: 1, value: null },
      ]);
    } finally {
      width.mockRestore();
    }
  });
});
