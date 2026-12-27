import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openGallery } from './fixtures';

test.use({ reducedMotion: 'reduce', viewport: { width: 320, height: 720 }, hasTouch: true });

test('Tab reaches panel controls and Escape returns to the link', async ({ page }) => {
  await openGallery(page, 'hover-card', 'light');
  const trigger = page.getByRole('link', { name: 'Олена Коваль' });
  const panel = page.locator('.vd-hover-card').first();
  await page.locator('#author').evaluate((el) => {
    el.tabIndex = -1;
    el.focus();
  });
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  await expect(panel).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(panel.locator('a')).toBeFocused();
  const box = await panel.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(320);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(panel).toBeHidden();
});

test('hover survives the gap and touch follows the link directly', async ({ page }) => {
  await openGallery(page, 'hover-card');
  const trigger = page.getByRole('link', { name: 'Олена Коваль' });
  const panel = page.locator('.vd-hover-card').first();
  await trigger.hover();
  await expect(panel).toBeVisible();
  await panel.hover();
  await page.waitForTimeout(180);
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await trigger.tap();
  await expect(page).toHaveURL(/\/gallery$/);
});
