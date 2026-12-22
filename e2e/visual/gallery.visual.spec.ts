import { expect, test } from '@playwright/test';
import { openGallery, type Theme } from '../fixtures';

/** Token pages catch palette/type/spacing drift; the rest cover common components and screens. */
const PAGES = [
  'workshop',
  'colors',
  'typography',
  'space',
  'elevation',
  'button',
  'input',
  'select',
  'card',
  'table',
  'sidebar',
  'screens/dashboard',
  'screens/settings',
  'screens/login',
];

for (const theme of ['dark', 'light'] as Theme[]) {
  for (const route of PAGES) {
    test(`${route} (${theme})`, async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-10-02T09:00:00Z'));
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openGallery(page, route, theme);
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot(`${route.replace('/', '-')}-${theme}.png`, {
        fullPage: true,
      });
    });
  }

  test(`workshop badge color list (${theme})`, async ({ page }) => {
    // Keep the viewport fixed while capturing the anchored list.
    await page.setViewportSize({ width: 1280, height: 980 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'workshop', theme);
    await page.evaluate(() => document.fonts.ready);

    await page.getByRole('button', { name: 'Badge', exact: true }).click();
    const color = page.getByRole('combobox', { name: 'Color' });
    await color.press('ArrowDown');
    await color.press('ArrowDown');
    await color.press('Enter');
    await expect(color).toHaveText('info');

    await color.press('Enter');
    await expect(page.getByRole('listbox')).toBeVisible();
    await expect(page.getByRole('option', { name: 'info' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(page).toHaveScreenshot(`workshop-badge-color-${theme}.png`);
  });
}
