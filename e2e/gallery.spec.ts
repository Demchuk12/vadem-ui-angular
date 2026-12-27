import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openGallery } from './fixtures';

test.use({ reducedMotion: 'reduce', viewport: { width: 320, height: 720 }, hasTouch: true });

test('modal keyboard navigation preserves focus at the ends and restores the last thumbnail', async ({
  page,
}) => {
  await openGallery(page, 'gallery');
  const gallery = page.locator('vd-gallery').first();
  const thumbs = gallery.locator('li button');
  await thumbs.first().press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'Закрити' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(dialog).toContainText('4 із 4');
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  await expect(dialog).toContainText('2 із 4');
  await expect(dialog.locator('figure')).toHaveAttribute('data-state', 'ready');
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  const prev = dialog.getByRole('button', { name: 'Попереднє зображення' });
  await prev.press('Space');
  await expect(prev).toBeDisabled();
  await expect(prev).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(dialog).toContainText('1 із 4');
  await page.keyboard.press('End');
  await page.keyboard.press('Escape');
  await expect(thumbs.last()).toBeFocused();
});

test('RTL arrows and horizontal touch reach the error slide', async ({ page }) => {
  await openGallery(page, 'gallery', 'light');
  const gallery = page.locator('vd-gallery').last();
  await gallery.locator('li button').first().tap();
  const dialog = page.getByRole('dialog');
  await page.keyboard.press('ArrowLeft');
  await expect(dialog).toContainText('2 із 3');
  await dialog.locator('figure').evaluate((el) => {
    for (const [type, x] of [
      ['touchstart', 30],
      ['touchend', 210],
    ] as const) {
      const point = { clientX: x, clientY: 90 };
      el.dispatchEvent(
        Object.assign(new Event(type, { bubbles: true }), {
          touches: type === 'touchstart' ? [point] : [],
          changedTouches: [point],
        }),
      );
    }
  });
  await expect(dialog).toContainText('Не вдалося завантажити зображення.');
  await dialog.getByRole('button', { name: 'Закрити' }).click();
  await expect(gallery.locator('li button').last()).toBeFocused();
});
