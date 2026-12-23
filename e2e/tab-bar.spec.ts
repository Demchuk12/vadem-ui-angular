import { expect, test } from '@playwright/test';
import { openGallery } from './fixtures';

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 420 });
  await openGallery(page, 'tab-bar');
});

test('only current destinations have a marker', async ({ page }) => {
  const current = page.getByRole('link', { name: 'Картки', exact: true });
  await expect(current).toHaveAttribute('aria-current', 'page');
  expect(await current.evaluate((el) => getComputedStyle(el, '::before').content)).not.toBe('none');
  expect(
    await page
      .locator('.vd-tab-bar [aria-current="false"]')
      .evaluate((el) => getComputedStyle(el, '::before').content),
  ).toBe('none');
});

test('items are at least 48px high and labels fit the phone', async ({ page }) => {
  const items = page.locator('.vd-tab-bar__item, .vd-tab-bar__action');
  await expect(items).toHaveCount(11);
  for (const item of await items.all()) {
    expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
  const label = page.getByText('Налаштування профілю', { exact: true });
  await expect(label).toHaveCSS('text-overflow', 'ellipsis');
  expect(await label.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
});

test('the sticky bar follows the viewport bottom while the phone scrolls', async ({ page }) => {
  const bar = page.locator('.vd-tab-bar[data-sticky]');
  await bar.evaluate((el) => el.parentElement!.scrollIntoView({ behavior: 'instant' }));
  for (const delta of [0, 60]) {
    await page.evaluate((y) => window.scrollBy({ top: y, behavior: 'instant' }), delta);
    await expect
      .poll(() => bar.evaluate((el) => Math.abs(el.getBoundingClientRect().bottom - innerHeight)))
      .toBeLessThan(1);
  }
});
