import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { leaveKey, openGallery } from './fixtures';

test.use({ reducedMotion: 'reduce' });

test('real typing, deleting across literals, middle insertion and caret placement', async ({
  page,
}) => {
  await openGallery(page, 'input-mask');
  const phone = page.getByRole('textbox', { name: 'Телефон' });
  await phone.focus();
  await phone.pressSequentially('0671234567');
  await expect(phone).toHaveValue('+38 (067) 123-45-67');
  await expect(page.getByText('Без маски: 0671234567')).toBeVisible();
  expect(await phone.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(19);

  // Backspace right after the hyphen deletes the preceding digit across the separator.
  await phone.evaluate((el: HTMLInputElement) => el.setSelectionRange(14, 14));
  await page.keyboard.press('Backspace');
  await expect(phone).toHaveValue('+38 (067) 124-56-7');
  expect(await phone.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(12);

  // Undo restores the previous formatted value and caret.
  await page.keyboard.press('ControlOrMeta+z');
  await expect(phone).toHaveValue('+38 (067) 123-45-67');
  expect(await phone.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(14);

  // Middle insertion and forward delete across a literal on the date field.
  const date = page.getByRole('textbox', { name: 'Дата народження' });
  await date.focus();
  await date.pressSequentially('12012026');
  await expect(date).toHaveValue('12.01.2026');
  await date.evaluate((el: HTMLInputElement) => el.setSelectionRange(1, 1));
  await page.keyboard.press('9');
  await expect(date).toHaveValue('19.20.1202');
  expect(await date.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(2);
  await page.keyboard.press('Delete');
  await expect(date).toHaveValue('19.01.202');
  expect(await date.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(2);
});

test('pasting formatted and unformatted phone numbers produces the same value', async ({
  page,
}) => {
  await openGallery(page, 'input-mask');
  const phone = page.getByRole('textbox', { name: 'Телефон' });
  await phone.focus();

  for (const sample of ['+380671234567', '380671234567', '067 123 45 67', '0671234567']) {
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.press('Backspace');
    await expect(phone).toHaveValue('');
    await page.keyboard.insertText(sample);
    await expect(phone).toHaveValue('+38 (067) 123-45-67');
  }
});

test('incomplete values show validation errors and pass axe at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await openGallery(page, 'input-mask', 'light');
  const phone = page.getByRole('textbox', { name: 'Телефон' });
  await phone.focus();
  await phone.pressSequentially('067');
  await phone.press(leaveKey());
  await expect(phone).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Введіть усі цифри номера')).toBeVisible();

  const card = page.getByRole('textbox', { name: 'Номер картки' });
  await card.focus();
  await card.pressSequentially('123456');
  await card.press(leaveKey());
  await expect(card).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Введіть усі 16 цифр картки')).toBeVisible();

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
});
