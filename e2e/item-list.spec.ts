import { expect, test } from '@playwright/test';
import { openGallery } from './fixtures';

test.beforeEach(async ({ page }) => openGallery(page, 'item-list'));

test('the end button acts independently and blank space follows the link', async ({ page }) => {
  const row = page.locator('.vd-item').first();
  const button = row.getByRole('button');
  await button.click();
  await expect(button).toHaveAccessibleName('Позначити як непрочитане');
  await expect(page).toHaveURL(/\/item-list$/);
  await row.click({ position: { x: 6, y: 10 } });
  await expect(page).toHaveURL(/#operations$/);
});

test('Tab follows native order and the link outlines the row', async ({ page }) => {
  const row = page.locator('.vd-item').first();
  const button = row.getByRole('button');
  await button.focus();
  await page.keyboard.press('Shift+Tab');
  await expect(row.getByRole('link')).toBeFocused();
  await expect(row).toHaveCSS('outline-style', 'solid');
  await expect(row).not.toHaveCSS('outline-width', '0px');
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(row).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Tab');
  await expect(button).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('button.vd-item__link')).toBeFocused();
});
