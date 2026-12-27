import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openGallery } from './fixtures';

test.use({ reducedMotion: 'reduce', viewport: { width: 320, height: 720 } });

test('popover opens by keyboard, scrolls, retains focus and passes axe at 320px', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await openGallery(page, 'notification-list', 'light');
  const bell = page.getByRole('button', { name: 'Сповіщення, 3 непрочитані' });
  const panel = page.locator('.vd-popover[aria-label="Сповіщення"]');

  await bell.focus();
  await page.keyboard.press('Enter');
  await expect(panel).toBeVisible();

  const markAll = panel.getByRole('button', { name: 'Позначити всі як прочитані' });
  await expect(markAll).toBeFocused();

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

  // Only one polite status region inside the notification list.
  await expect(panel.locator('[role="status"]')).toHaveCount(1);
  await expect(panel.locator('[role="status"]')).toHaveText('3 непрочитані');

  // Tab visits the scrollable list and ArrowDown scrolls it.
  await page.keyboard.press('Tab');
  const list = panel.locator('ul.vd-notification-list__list');
  await expect(list).toBeFocused();
  expect(await list.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);

  // Tab to the first item's link, then its read toggle; toggling keeps focus on the button.
  await page.keyboard.press('Tab');
  await expect(panel.getByRole('link', { name: 'Переказ зараховано' })).toBeFocused();
  await page.keyboard.press('Tab');
  const toggle = list.locator('li').first().getByRole('button');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAccessibleName('Позначити «Переказ зараховано» як прочитане');
  await page.keyboard.press('Enter');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAccessibleName('Позначити «Переказ зараховано» як непрочитане');
  await expect(panel.locator('[role="status"]')).toHaveText('2 непрочитані');

  // Activating "Mark all as read" hides the button and moves focus to the heading.
  await markAll.focus();
  await page.keyboard.press('Enter');
  await expect(markAll).toBeHidden();
  await expect(panel.locator('.vd-notification-list__title')).toBeFocused();
  await expect(panel.locator('[role="status"]')).toHaveText('Немає непрочитаних');
  await expect(page.getByRole('button', { name: 'Сповіщення, немає непрочитаних' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(page.getByRole('button', { name: 'Сповіщення, немає непрочитаних' })).toBeFocused();
  expect(errors).toEqual([]);
});

test('RTL layout and dark theme pass axe at 320px without horizontal overflow', async ({
  page,
}) => {
  await openGallery(page, 'notification-list', 'dark', 'rtl');
  const bell = page.getByRole('button', { name: 'Сповіщення, 3 непрочитані' });
  const panel = page.locator('.vd-popover[aria-label="Сповіщення"]');
  await bell.click();
  await expect(panel).toBeVisible();

  const box = await panel.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(320);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
});
