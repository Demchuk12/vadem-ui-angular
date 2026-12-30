import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';
import { openGallery } from './fixtures';

function cell(grid: Locator, row: number, col: number) {
  return grid.locator(`tr[aria-rowindex="${row + 1}"] > td[aria-colindex="${col}"]`);
}

test('fills a row, validates and cancels using the keyboard', async ({ page }) => {
  await openGallery(page, 'data-grid');
  const grid = page.getByRole('grid', { name: 'Ціни на грудень' });
  const press = (key: string) => page.keyboard.press(key);
  await cell(grid, 1, 1).focus();
  await press('ArrowRight');
  await press('F2');
  const editor = grid.getByRole('textbox');
  await expect(editor).toHaveValue('Еспресо');
  await page.keyboard.type('abc');
  await expect(editor).toHaveValue('Еспресоabc');
  await press('Escape');
  await expect(cell(grid, 1, 2)).toHaveText('Еспресо');
  await page.keyboard.type('Mocha');
  await press('Tab');
  await page.keyboard.type('-4');
  await press('Enter');
  await expect(editor).toHaveAttribute('aria-invalid', 'true');
  await expect(editor).toHaveAccessibleDescription('Ціна має бути більшою за нуль.');
  await press('Control+a');
  await page.keyboard.type('95,5');
  await press('Tab');
  await expect(cell(grid, 1, 3)).toHaveText('95,5');
  await page.keyboard.type('22.12.2026');
  await press('Tab');
  await expect(cell(grid, 1, 4)).toHaveText('22.12.2026');
  await press('Enter');
  const choice = grid.getByRole('combobox');
  await expect(choice).toHaveAttribute('aria-expanded', 'true');
  await press('ArrowDown');
  await press('Enter');
  await expect(choice).toHaveAttribute('aria-expanded', 'false');
  await press('Tab');
  await expect(cell(grid, 1, 5)).toContainText('Їжа');
  await press('Space');
  await expect(cell(grid, 1, 6).locator('input')).not.toBeChecked();
  await press('Home');
  await press('ArrowRight');
  await press('Enter');
  await press('Enter');
  await expect(cell(grid, 2, 2)).toBeFocused();
  await press('Tab');
  const large = page.getByRole('grid', { name: 'Усі заклади' });
  await expect(cell(large, 1, 1)).toBeFocused();
  await press('Shift+Tab');
  await expect(cell(grid, 2, 2)).toBeFocused();
});

test('copies and pastes blocks, fills and clears', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'System clipboard permissions require Chromium');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openGallery(page, 'data-grid');
  const grid = page.getByRole('grid', { name: 'Ціни на грудень' });
  const press = (key: string) => page.keyboard.press(key);
  await cell(grid, 1, 1).focus();
  await press('ArrowRight');
  await press('Shift+ArrowRight');
  await press('Shift+ArrowDown');
  await press('Control+c');
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain('Еспресо\t45');
  await press('Escape');
  await press('ArrowDown');
  await press('ArrowLeft');
  await press('Control+v');
  await expect(cell(grid, 3, 2)).toHaveText('Еспресо');
  await expect(cell(grid, 4, 2)).toHaveText('Американо');
  await press('ArrowRight');
  await press('ArrowRight');
  await press('Control+c');
  await press('ArrowDown');
  await press('Shift+ArrowDown');
  await press('Control+v');
  await expect(cell(grid, 5, 4)).toHaveText('12.12.2026');
  await press('Delete');
  await expect(cell(grid, 4, 4)).toHaveText('');
  await expect(cell(grid, 5, 4)).toHaveText('');
  await page.evaluate(() => navigator.clipboard.writeText('bad\tНапої\tTRUE\textra'));
  await press('Control+v');
  await expect(page.getByRole('status').filter({ hasText: 'Пропущено: 2' })).toBeVisible();
});

test('windows 10000 rows and retains DOM focus across wheel scroll', async ({ page }) => {
  await openGallery(page, 'data-grid');
  const grid = page.getByRole('grid', { name: 'Усі заклади' });
  const box = page.locator('.vd-data-grid__scroll', { has: grid });
  await cell(grid, 1, 1).focus();
  await page.keyboard.press('End');
  await expect(cell(grid, 1, 6)).toBeFocused();
  await page.keyboard.press('PageDown');
  const active = grid.locator('td:focus');
  const row = Number(await active.locator('..').getAttribute('aria-rowindex')) - 1;
  expect(row).toBeGreaterThan(1);
  await box.hover();
  await page.mouse.wheel(0, 2500);
  await expect.poll(() => box.evaluate((el) => el.scrollTop)).toBeGreaterThan(200);
  await expect(cell(grid, row, 6)).toBeFocused();
  await page.keyboard.press('Control+End');
  await expect(cell(grid, 10000, 6)).toBeFocused();
  await expect(cell(grid, 10000, 6)).toBeInViewport();
  expect(await grid.getByRole('row').count()).toBeLessThan(50);
});

test('mirrors arrows at 320px and keeps scrolling local', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openGallery(page, 'data-grid');
  const grid = page.getByRole('grid', { name: 'Меню філії' });
  await cell(grid, 1, 1).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(cell(grid, 1, 2)).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(cell(grid, 1, 1)).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

for (const theme of ['dark', 'light'] as const) {
  test('axe ' + theme, async ({ page }) => {
    await openGallery(page, 'data-grid', theme);
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  });
}
