import { expect, test } from '@playwright/test';
import { openGallery } from './fixtures';

test('client actions wrap below the text without horizontal overflow at 320px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openGallery(page, 'page-header');
  const header = page.locator('.vd-page-header').first();
  await expect(header).toBeVisible();
  const text = await header.locator('.vd-page-header__text').boundingBox();
  const media = await header.locator('.vd-page-header__media').boundingBox();
  expect(media!.y).toBeLessThan(text!.y + text!.height);
  const actions = await header.locator('.vd-page-header__actions').boundingBox();
  expect(actions!.y).toBeGreaterThanOrEqual(text!.y + text!.height);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
});
