import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';
import { openGallery } from './fixtures';

test.use({ reducedMotion: 'reduce' });

function row(region: Locator, index: number) {
  return region.locator(`[data-vd-virtual-row="${index}"]`);
}

async function visibleRow(region: Locator, index: number) {
  await expect
    .poll(() =>
      region.evaluate((el, i) => {
        const rect = el.querySelector(`[data-vd-virtual-row="${i}"]`)?.getBoundingClientRect();
        const bounds = el.getBoundingClientRect();
        const header = el.querySelector('thead th')?.getBoundingClientRect();
        return (
          !!rect &&
          rect.top >= (header?.bottom ?? bounds.top) - 1 &&
          rect.bottom <= bounds.top + el.clientTop + el.clientHeight + 1
        );
      }, index),
    )
    .toBe(true);
}

test('keeps both windows bounded through End and returns focus to the viewport', async ({
  page,
}) => {
  await openGallery(page, 'virtual');
  const table = page.locator('.records');
  await row(table, 0).getByRole('checkbox').focus();
  for (const index of [2500, 5000, 7500]) {
    await table.evaluate((el, i) => {
      el.scrollTop = (el.scrollHeight * i) / 10000;
    }, index);
    await expect(row(table, index)).toHaveCount(1);
    await expect.poll(() => table.locator('tr').count()).toBeLessThan(80);
  }
  await expect(table).toBeFocused();
  for (const region of [table, page.locator('.list')]) {
    await region.press('End');
    await visibleRow(region, 9999);
    await expect.poll(() => region.locator('tr,li').count()).toBeLessThan(80);
  }
});

test('reveals rows on either side of a sticky header and preserves sort position and selection', async ({
  page,
}) => {
  await openGallery(page, 'virtual');
  const region = page.locator('.records');
  const field = page.getByRole('spinbutton');
  const go = async (n: number) => {
    await field.fill(String(n));
    await page.getByRole('button', { name: 'Перейти', exact: true }).click();
    await visibleRow(region, n - 1);
  };
  await go(9000);
  await go(5000);
  await row(region, 4999).getByRole('checkbox').check();
  const top = await region.evaluate((el) => el.scrollTop);
  const sort = region.getByRole('button', { name: 'Номер' });
  await sort.click();
  await sort.click();
  await expect(row(region, 4999).getByRole('rowheader')).toHaveText('5001');
  await expect.poll(() => region.evaluate((el) => el.scrollTop)).toBe(top);
  await expect(row(region, 5000).getByRole('checkbox')).toBeChecked();
});

test('native Tab and Shift+Tab replenish the window at both edges', async ({ page }) => {
  await openGallery(page, 'virtual');
  const region = page.locator('.records');
  await region.evaluate((el) => {
    el.scrollTop = el.scrollHeight / 2;
  });
  await expect(row(region, 5000)).toHaveCount(1);
  for (const reverse of [false, true]) {
    const rows = region.locator('[data-vd-virtual-row]');
    const edge = reverse ? rows.first() : rows.last();
    const start = Number(await edge.getAttribute('data-vd-virtual-row'));
    await row(region, start).getByRole('checkbox').focus();
    await visibleRow(region, start);
    const next = start + (reverse ? -1 : 1);
    await expect(row(region, next)).toHaveCount(1);
    await page.keyboard.press(reverse ? 'Shift+Tab' : 'Tab');
    await expect(row(region, next).getByRole('checkbox')).toBeFocused();
    await visibleRow(region, next);
  }
});

test('a slow click on a row cut by the edge still reaches its control', async ({ page }) => {
  await openGallery(page, 'virtual');
  const region = page.locator('.records');
  await region.evaluate((el) => {
    el.scrollIntoView({ block: 'center' });
    el.scrollTop = 500;
  });
  await expect(row(region, 14)).toHaveCount(1);
  const point = await region.evaluate((el) => {
    const bottom = el.getBoundingClientRect().top + el.clientTop + el.clientHeight;
    const boxes = [...el.querySelectorAll('tbody input')].map((box) => box.getBoundingClientRect());
    const box = boxes.find((rect) => rect.top > bottom - 40)!;
    el.scrollTop += box.top + 6 - bottom;
    return { x: box.x + box.width / 2, y: bottom - 3 };
  });
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.waitForTimeout(100);
  await page.mouse.up();
  await expect(region.locator('tbody input:checked')).toHaveCount(1);
});

test('clamps after filtering at the end and recovers from empty', async ({ page }) => {
  await openGallery(page, 'virtual');
  const region = page.locator('.records');
  await region.press('End');
  await visibleRow(region, 9999);
  const search = page.getByRole('searchbox', { name: 'Пошук за номером' });
  await search.fill('9999');
  await expect(row(region, 0)).toContainText('9999');
  await visibleRow(region, 0);
  await search.fill('99999');
  await expect(region.getByText(/Відправлень не знайдено/)).toBeVisible();
  await search.clear();
  await visibleRow(region, 0);
});

test('resizes, remeasures density and retains the same row', async ({ page }) => {
  await openGallery(page, 'virtual');
  const region = page.locator('.records');
  const rows = region.locator('[data-vd-virtual-row]');
  const initial = await rows.count();
  await region.evaluate((el) => {
    el.style.blockSize = '600px';
  });
  await expect.poll(() => rows.count()).toBeGreaterThan(initial);
  await page.getByRole('button', { name: 'Перейти', exact: true }).click();
  await visibleRow(region, 4999);
  const before = await region.evaluate((el) => el.scrollTop);
  await region.evaluate((el) => el.setAttribute('data-density', 'compact'));
  await expect.poll(() => region.evaluate((el) => el.scrollTop)).toBeLessThan(before * 0.98);
  await visibleRow(region, 4995);
});

for (const theme of ['dark', 'light'] as const) {
  test(`320px RTL and axe in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    await openGallery(page, 'virtual', theme, 'rtl');
    const region = page.locator('.records');
    await expect(region).toHaveCSS('direction', 'rtl');
    await region.press('End');
    await visibleRow(region, 9999);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(320);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  });
}
