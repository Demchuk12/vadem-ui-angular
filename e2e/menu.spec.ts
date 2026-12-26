import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openGallery } from './fixtures';

const trigger = (page: Page) => page.getByRole('button', { name: 'Налаштувати вигляд' });
const sort = (page: Page) => page.getByRole('menuitem', { name: 'Сортування' });
const child = (page: Page) => page.getByRole('menu', { name: 'Сортування' });
const first = (page: Page) => page.getByRole('menuitemradio', { name: 'Назва' });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

for (const [theme, dir, forward, back] of [
  ['dark', 'ltr', 'ArrowRight', 'ArrowLeft'],
  ['light', 'rtl', 'ArrowLeft', 'ArrowRight'],
] as const) {
  test(`submenu keyboard, axe and focus return in ${dir}`, async ({ page }) => {
    await openGallery(page, 'menu', theme, dir);
    await trigger(page).press('Enter');
    await expect(sort(page)).toBeFocused();
    await page.keyboard.press(forward);
    await expect(first(page)).toBeFocused();
    await expect(sort(page)).toHaveAttribute('aria-expanded', 'true');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
    await page.keyboard.press(back);
    await expect(sort(page)).toBeFocused();
    await expect(child(page)).toBeHidden();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await expect(page.getByRole('menuitemradio', { name: 'Дата зміни' })).toBeChecked();
    await expect(first(page)).not.toBeChecked();
    await page.keyboard.press('Escape');
    await expect(sort(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect(trigger(page)).toBeFocused();
    await expect(page.getByRole('menu')).toHaveCount(0);
  });
}

test('hover crosses sibling rows, sibling hover closes, outside click dismisses both', async ({
  page,
}) => {
  await openGallery(page, 'menu');
  await trigger(page).click();
  await sort(page).hover();
  await expect(child(page)).toBeVisible();
  const last = page.getByRole('menuitemradio', { name: 'Розмір' });
  const box = (await last.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 12 });
  await expect(last).toBeFocused();
  await page.getByRole('menuitemcheckbox').first().hover();
  await expect(child(page)).toBeHidden();
  await sort(page).hover();
  await expect(child(page)).toBeVisible();
  await page.mouse.click(2, 2);
  await expect(page.getByRole('menu')).toHaveCount(0);
});

test('a submenu sits beside its item on a scrolled page', async ({ page }) => {
  await openGallery(page, 'menu');
  await trigger(page).evaluate((el) => el.scrollIntoView({ block: 'center' }));
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await trigger(page).press('Enter');
  await page.keyboard.press('ArrowRight');
  await expect(first(page)).toBeFocused();
  const item = (await sort(page).boundingBox())!;
  const panel = (await child(page).boundingBox())!;
  expect(Math.abs(panel.y - item.y)).toBeLessThan(2);
  expect(Math.abs(panel.x - (item.x + item.width))).toBeLessThan(2);
});

test('checkbox policies and Tab out of a submenu', async ({ page }) => {
  await openGallery(page, 'menu');
  await trigger(page).press('Enter');
  await page.keyboard.press('ArrowDown');
  const check = page.getByRole('menuitemcheckbox').first();
  await expect(check).toBeFocused();
  await check.press('Enter');
  await expect(check).toBeChecked();
  await check.click();
  await expect(check).not.toBeChecked();
  await page.getByRole('menuitemcheckbox').last().click();
  await expect(trigger(page)).toBeFocused();
  await trigger(page).press('Enter');
  await sort(page).press('ArrowRight');
  await first(page).press('Tab');
  await expect(page.getByRole('menu')).toHaveCount(0);
});

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 640 } });
  test('tap toggles a submenu within the viewport', async ({ page }) => {
    await openGallery(page, 'menu');
    await trigger(page).tap();
    await sort(page).tap();
    await expect(child(page)).toBeVisible();
    const box = (await child(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(640);
    await sort(page).tap();
    await expect(child(page)).toBeHidden();
    await expect(sort(page)).toBeVisible();
  });
});
