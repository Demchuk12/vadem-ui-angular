import { expect, test } from '@playwright/test';
import { openGallery } from './fixtures';

test.use({ reducedMotion: 'reduce', viewport: { width: 320, height: 720 } });

test('native fragments stay on the page and follow a nested scrollport to its end', async ({
  page,
}) => {
  await openGallery(page, 'table-of-contents', 'light', 'rtl');
  const nav = page.getByRole('navigation', { name: 'На цій сторінці' });
  const current = nav.locator('[aria-current=location]');
  await expect(current).toHaveText('Маршрут');
  await page.locator('base').evaluate((el) => el.setAttribute('href', '/nested/'));
  const trail = nav.locator('a').nth(1);
  await trail.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/table-of-contents#trail$/);
  await expect(current).toHaveText('Стежка до водоспаду Пробій');
  await page
    .locator('article[aria-label="Путівник"]')
    .evaluate((el) => (el.scrollTop = el.scrollHeight));
  await expect(current).toHaveText('Дорога додому');
  expect(await nav.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});
