import { expect, test } from '@playwright/test';
import { openGallery } from './fixtures';

test.beforeEach(async ({ page }) => openGallery(page, 'amount-input'));

test('typing preserves the draft and Tab moves directly between currencies', async ({ page }) => {
  const amount = page.getByRole('textbox', { name: 'Ціна у гривнях' });
  await amount.focus();
  await amount.pressSequentially('1234,5');
  await expect(amount).toHaveValue('1234,5');
  await amount.press('Tab');
  await expect(amount).toHaveValue(/^1\s234,50$/);
  await expect(page.getByRole('textbox', { name: 'Ціна в доларах США' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('textbox', { name: 'Ціна в єнах' })).toBeFocused();
});

test('blur exposes the message in the accessible description', async ({ page }) => {
  const amount = page.getByRole('textbox', { name: 'Ціна у гривнях' });
  const message = 'Введіть суму, наприклад 1 234,50.';
  await amount.fill('1,2345');
  await amount.press('Tab');
  await expect(page.getByText(message, { exact: true })).toBeVisible();
  await expect(amount).toHaveAccessibleDescription(message);
  await expect(amount).toHaveAttribute('aria-invalid', 'true');
  await expect(amount).toHaveValue('1,2345');
});

test('Enter formats without moving focus', async ({ page }) => {
  const amount = page.getByRole('textbox', { name: 'Ціна у гривнях' });
  await amount.fill('1234,5');
  await amount.press('Enter');
  await expect(amount).toHaveValue(/^1\s234,50$/);
  await expect(amount).toBeFocused();
});

test('long labels and errors fit at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const amount = page.getByRole('textbox', { name: 'Коригування залишку' });
  await amount.fill('101');
  await amount.press('Tab');
  await expect(page.getByText('Від -100 до 100.')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
