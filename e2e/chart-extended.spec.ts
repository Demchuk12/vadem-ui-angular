import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openGallery } from './fixtures';

test.use({ reducedMotion: 'reduce' });

const chartByTitle = (page: Page, selector: string, title: string) =>
  page
    .locator('main')
    .locator(selector)
    .filter({ has: page.locator('.vd-chart__title', { hasText: title }) });

test('interactive bar and line charts expose button roles, keyboard activation, focus retention, and mark vs band clicks', async ({
  page,
}) => {
  await openGallery(page, 'chart');
  const status = page.getByTestId('chart-selection');

  // Non-interactive bar chart stays unchanged (role="img", no data-interactive).
  const staticBars = chartByTitle(page, 'vd-bar-chart', 'Запити до API');
  await expect(staticBars).not.toHaveAttribute('data-interactive', '');
  await expect(staticBars.locator('.vd-chart__hit').first()).toHaveAttribute('role', 'img');

  // Interactive bar chart: keyboard Enter/Space emits seriesIndex null and keeps focus.
  const bars = chartByTitle(page, 'vd-bar-chart', 'Інтерактивні збірки');
  await expect(bars).toHaveAttribute('data-interactive', '');
  const barHits = bars.locator('.vd-chart__hit');
  await expect(bars.locator('.vd-chart__hit[tabindex="0"]')).toHaveCount(1);
  await expect(barHits.first()).toHaveAttribute('role', 'button');

  await barHits.first().focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('Стовпчики · Вт (індекс 1, ряд: уся категорія)');
  await expect(barHits.nth(1)).toBeFocused();

  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await expect(status).toHaveText('Стовпчики · Ср (індекс 2, ряд: уся категорія)');
  await expect(barHits.nth(2)).toBeFocused();

  // Clicking directly on a grouped bar reports its series; clicking high empty band space reports null.
  const firstBarBox = (await bars.locator('.vd-chart__bar').first().boundingBox())!;
  await page.mouse.click(
    firstBarBox.x + firstBarBox.width / 2,
    firstBarBox.y + firstBarBox.height / 2,
  );
  await expect(status).toHaveText('Стовпчики · Пн (індекс 0, ряд: Успішні)');

  const lastHitBox = (await barHits.last().boundingBox())!;
  await page.mouse.click(lastHitBox.x + lastHitBox.width / 2, lastHitBox.y + 4);
  await expect(status).toHaveText('Стовпчики · Нд (індекс 6, ряд: уся категорія)');

  // Interactive line chart: keyboard activation and direct dot click vs band click.
  const lines = chartByTitle(page, 'vd-line-chart', 'Інтерактивна затримка');
  const lineHits = lines.locator('.vd-chart__hit');
  await expect(lineHits.first()).toHaveAttribute('role', 'button');
  await lineHits.first().focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('Лінії · Т2 (індекс 1, ряд: уся категорія)');
  await expect(lineHits.nth(1)).toBeFocused();

  // Hover first category so dots appear at Т1, then click the first dot directly.
  const lineHit0 = (await lineHits.first().boundingBox())!;
  await page.mouse.move(lineHit0.x + lineHit0.width / 2, lineHit0.y + lineHit0.height / 2);
  const dotBox = (await lines.locator('.vd-chart__dot').first().boundingBox())!;
  await page.mouse.click(dotBox.x + dotBox.width / 2, dotBox.y + dotBox.height / 2);
  await expect(status).toHaveText('Лінії · Т1 (індекс 0, ряд: Київ)');
});

test('interactive donut uses native row buttons with original indices and leaves merged Other non-interactive', async ({
  page,
}) => {
  await openGallery(page, 'chart');
  const status = page.getByTestId('chart-selection');

  const staticDonut = chartByTitle(page, 'vd-donut-chart', 'Витрати за грудень');
  await expect(staticDonut.locator('.vd-donut__button')).toHaveCount(0);

  const donut = chartByTitle(page, 'vd-donut-chart', 'Інтерактивні витрати');
  // 5 named slices have native buttons; the 6th merged "Інше" row has no button.
  const buttons = donut.locator('.vd-donut__button');
  await expect(buttons).toHaveCount(5);
  await expect(donut.locator('.vd-donut__item').last().locator('button')).toHaveCount(0);

  // "Кафе й ресторани" is 3rd in descending order, but its original categories index is 3.
  const cafeBtn = donut.getByRole('button', { name: /Кафе й ресторани/ });
  await cafeBtn.focus();
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('Кільце · Кафе й ресторани (індекс 3)');
  await expect(cafeBtn).toBeFocused();

  // Pointer click on a ring slice emits its original index.
  await donut.locator('.vd-donut__slice').nth(1).click();
  await expect(status).toHaveText('Кільце · Комуналка (індекс 1)');

  // Clicking the merged "Інше" slice emits nothing and stays non-interactive.
  const otherSlice = donut.locator('.vd-donut__slice').last();
  await expect(otherSlice).not.toHaveAttribute('data-interactive', '');
  await otherSlice.click();
  await expect(status).toHaveText('Кільце · Комуналка (індекс 1)');
});

test('heatmap supports 2D keyboard navigation, Home/End, Ctrl+Home/End, tooltips, cellClick and data table', async ({
  page,
}) => {
  await openGallery(page, 'chart');
  const heatmap = chartByTitle(page, 'vd-heatmap', 'Активність API за змінами');
  const status = page.getByTestId('heatmap-selection');

  await expect(heatmap.locator('.vd-heatmap__legend .vd-heatmap__swatch')).toHaveCount(5);
  await expect(heatmap.locator('.vd-heatmap__hit[tabindex="0"]')).toHaveCount(1);

  const cell = (r: number, c: number) =>
    heatmap.locator(`.vd-heatmap__hit[data-row="${r}"][data-col="${c}"]`);

  await expect(cell(0, 0)).toHaveAttribute('role', 'button');
  await expect(cell(0, 0)).toHaveAttribute('aria-label', 'Пн, 00:00: 12');
  await expect(cell(0, 1)).toHaveAttribute('aria-label', 'Пн, 04:00: —');

  await cell(0, 0).focus();
  await expect(heatmap.locator('.vd-heatmap__tooltip')).toBeVisible();
  await expect(heatmap.locator('.vd-heatmap__tooltip')).toContainText('Пн, 00:00');

  await page.keyboard.press('ArrowRight');
  await expect(cell(0, 1)).toBeFocused();
  await expect(heatmap.locator('.vd-heatmap__tooltip')).toContainText('—');

  await page.keyboard.press('End');
  await expect(cell(0, 5)).toBeFocused();

  await page.keyboard.press('Home');
  await expect(cell(0, 0)).toBeFocused();

  await page.keyboard.press('Control+End');
  await expect(cell(4, 5)).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(status).toHaveText('Клітинка · Пт, 20:00: 20');
  await expect(cell(4, 5)).toBeFocused();

  await page.keyboard.press('Control+Home');
  await expect(cell(0, 0)).toBeFocused();

  // Pointer click on a cell emits cellClick and shows its tooltip.
  await cell(1, 3).click();
  await expect(status).toHaveText('Клітинка · Вт, 12:00: 92');
  await expect(heatmap.locator('.vd-heatmap__tooltip')).toContainText('92');

  // Data table toggle swaps to full table with dashes for missing cells.
  const toggle = heatmap.getByRole('button', { name: 'Таблиця даних', exact: true });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  const table = heatmap
    .getByRole('region', { name: 'Активність API за змінами' })
    .getByRole('table');
  await expect(table.getByRole('columnheader')).toHaveCount(7);
  await expect(table.getByRole('row')).toHaveCount(6);
  await expect(table).toContainText('—');
});

test('scatter chart orders keyboard traversal by x then y, uses 4 marker shapes, 24px hover, and pointClick', async ({
  page,
}) => {
  await openGallery(page, 'chart');
  const scatter = chartByTitle(page, 'vd-scatter-chart', 'Затримка та доступність вузлів');
  const status = page.getByTestId('scatter-selection');

  await expect(scatter.locator('.vd-chart__legend-item')).toHaveCount(4);
  for (const shape of ['circle', 'square', 'triangle', 'diamond']) {
    await expect(
      scatter.locator(`.vd-scatter__point[data-shape="${shape}"]`).first(),
    ).toBeVisible();
  }

  const hits = scatter.locator('.vd-scatter__hit');
  await expect(scatter.locator('.vd-scatter__hit[tabindex="0"]')).toHaveCount(1);
  await expect(hits.first()).toHaveAttribute('role', 'button');
  // Smallest x is kyiv-1 (118), next is waw-1 (132), then kyiv-2 (142).
  await expect(hits.nth(0)).toHaveAttribute('aria-label', /kyiv-1/);
  await expect(hits.nth(1)).toHaveAttribute('aria-label', /waw-1/);
  await expect(hits.nth(2)).toHaveAttribute('aria-label', /kyiv-2/);

  await hits.first().focus();
  await expect(scatter.locator('.vd-scatter__tooltip')).toContainText('kyiv-1');
  await page.keyboard.press('ArrowRight');
  await expect(hits.nth(1)).toBeFocused();
  await expect(scatter.locator('.vd-scatter__tooltip')).toContainText('waw-1');

  await page.keyboard.press('Space');
  await expect(status).toHaveText('Точка · Варшава / waw-1 (1:0)');
  await expect(hits.nth(1)).toBeFocused();

  // Pointer click near the first point emits pointClick.
  const firstPoint = (await hits.first().boundingBox())!;
  await page.mouse.click(
    firstPoint.x + firstPoint.width / 2 + 8,
    firstPoint.y + firstPoint.height / 2,
  );
  await expect(status).toHaveText('Точка · Київ / kyiv-1 (0:0)');
  await expect(scatter.locator('.vd-scatter__tooltip')).toContainText('kyiv-1');

  // Data table toggle shows all points in x-then-y order.
  const toggle = scatter.getByRole('button', { name: 'Таблиця даних', exact: true });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  const table = scatter
    .getByRole('region', { name: 'Затримка та доступність вузлів' })
    .getByRole('table');
  await expect(table.getByRole('row')).toHaveCount(10);
});

for (const theme of ['dark', 'light'] as const) {
  for (const dir of ['ltr', 'rtl'] as const) {
    test(`320px responsive scroll, RTL and axe (${theme}, ${dir})`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await openGallery(page, 'chart', theme, dir);

      // Dense 24-column heatmap scrolls inside its own container; compact 6-column heatmap does not.
      const compact = chartByTitle(page, 'vd-heatmap', 'Активність API за змінами');
      const dense = chartByTitle(page, 'vd-heatmap', 'Добове навантаження (24 години)');
      await expect(compact.locator('.vd-heatmap__scroll')).not.toHaveAttribute(
        'data-scrollable',
        '',
      );
      await expect(dense.locator('.vd-heatmap__scroll')).toHaveAttribute('data-scrollable', '');
      await expect
        .poll(() =>
          dense.locator('.vd-heatmap__scroll').evaluate((el) => el.scrollWidth > el.clientWidth),
        )
        .toBe(true);

      // The page itself never overflows 320px.
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(320);

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => ({ id: v.id, n: v.nodes.map((n) => n.target) })),
      ).toEqual([]);
    });
  }
}

test('a scatter tooltip fits its plot at 320px and a drag onto the plot does not activate', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openGallery(page, 'chart');
  const scatter = chartByTitle(page, 'vd-scatter-chart', 'Затримка та доступність вузлів');
  const points = scatter.locator('.vd-scatter__hit');
  const count = await points.count();
  for (let i = 0; i < count; i++) {
    await points.nth(i).focus();
    await expect(scatter.locator('.vd-scatter__tooltip')).toBeVisible();
    const fits = await scatter.evaluate((el) => {
      const plot = el.querySelector('.vd-chart__plot')!.getBoundingClientRect();
      const tip = el.querySelector('.vd-scatter__tooltip')!;
      const box = tip.getBoundingClientRect();
      return (
        box.left >= plot.left - 1 &&
        box.right <= plot.right + 1 &&
        tip.scrollWidth <= tip.clientWidth
      );
    });
    expect(fits).toBe(true);
  }

  const status = page.getByTestId('scatter-selection');
  const before = await status.textContent();
  const title = (await scatter.locator('.vd-chart__title').boundingBox())!;
  const point = (await points.first().boundingBox())!;
  await page.mouse.move(title.x + 5, title.y + 5);
  await page.mouse.down();
  await page.mouse.move(point.x + 20, point.y + 20, { steps: 4 });
  await page.mouse.up();
  await expect(status).toHaveText(before!.trim());
  await points.first().click();
  await expect(status).not.toHaveText(before!.trim());
});
