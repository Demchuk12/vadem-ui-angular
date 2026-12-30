import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { openGallery } from './fixtures';

async function audit(page: Page) {
  const panel = page.locator(':popover-open');
  await expect(panel).toBeVisible();
  await expect(panel).toBeInViewport({ ratio: 0.99 });
  expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(
    result.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) })),
  ).toEqual([]);
}

for (const dir of ['ltr', 'rtl']) {
  const theme = dir === 'rtl' ? 'light' : 'dark';
  const forward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  test(`range presets, seam and shrinking from the focused second month (${dir})`, async ({
    page,
  }) => {
    // Two axe runs over the whole page.
    test.slow();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'date-range-picker', theme, dir);
    const trigger = page.getByRole('button', { name: 'Календар нарахувань' });
    await trigger.click();
    const panel = page.getByRole('dialog', { name: 'Період нарахування' });
    const date = (iso: string) => panel.locator(`[data-date="${iso}"]`);
    await expect(panel.locator('[data-date]')).toHaveCount(61);
    await expect(panel.locator('[tabindex="0"]')).toHaveCount(1);
    await expect(date('2026-10-30')).toBeFocused();
    await page.keyboard.press('PageDown');
    await expect(date('2026-11-30')).toBeFocused();
    await date('2026-10-31').press(forward);
    await expect(date('2026-11-01')).toBeFocused();
    await audit(page);
    await page.setViewportSize({ width: 320, height: 760 });
    // The reflow moves the trigger off screen, so check the open panel by CSS, then reopen it.
    const open = page.locator(':popover-open [data-date]');
    await expect(open).toHaveCount(42);
    await expect(page.locator(':popover-open [data-date="2026-11-01"]')).toBeFocused();
    await page.keyboard.press('Escape');
    await trigger.click();
    await expect(open).toHaveCount(42);
    await audit(page);
    const presets = panel.getByRole('group', { name: 'Готові періоди' });
    await expect(presets.getByRole('button', { name: 'IV квартал' })).toBeDisabled();
    await presets.getByRole('button', { name: 'Жовтень' }).click();
    await expect(trigger).toBeFocused();
    await trigger.click();
    await expect(presets.getByRole('button', { name: 'Жовтень' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
  test(`month and year grid keys, bounds and dismissal (${dir})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'month-picker', theme, dir);
    const fields = page.locator('.vd-month-picker__trigger');
    await fields.first().press('Alt+ArrowDown');
    const active = page.locator(':popover-open [tabindex="0"]');
    await expect(active).toBeFocused();
    await expect(active).toHaveAttribute('data-value', '2026-10');
    await page.keyboard.press(forward);
    await expect(active).toHaveAttribute('data-value', '2026-11');
    await page.keyboard.press('PageDown');
    await expect(active).toHaveAttribute('data-value', '2027-03');
    await audit(page);
    await page.keyboard.press('Enter');
    await expect(fields.first()).toBeFocused();
    await expect(fields.first()).toContainText('2027');
    await fields.first().click();
    await page.getByRole('button', { name: 'Очистити' }).click();
    await expect(fields.first()).toBeFocused();
    await expect(fields.first()).not.toContainText('2027');
    await fields.nth(1).press('Space');
    await expect(active).toBeFocused();
    await page.keyboard.press('PageUp');
    await expect(active).toHaveAttribute('data-value', '2013');
    await audit(page);
    await page.keyboard.press('Escape');
    await expect(fields.nth(1)).toBeFocused();
    await expect(fields.nth(1)).toContainText('2025');
  });
  test(`composed date and time keyboard with open popups (${dir})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'date-time-input', theme, dir);
    const field = page.locator('vd-date-time-input').first();
    await field.locator('vd-date-picker button').first().press('Enter');
    await expect(field.locator('[data-date="2026-10-08"]')).toBeFocused();
    await audit(page);
    await page.keyboard.press(forward);
    await page.keyboard.press('Enter');
    await expect(field.locator('input[type=text]')).toHaveValue('09.10.2026');
    const time = field.locator('input[type=time]');
    await time.press('Alt+ArrowDown');
    await expect(field.locator('[data-column=hours] [tabindex="0"]')).toBeFocused();
    await audit(page);
    await page.keyboard.press('Home');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Home');
    await page.keyboard.press('Enter');
    await expect(time).toBeFocused();
    await expect(time).toHaveValue('00:00');
    await expect(page.getByText('2026-10-09T00:00')).toBeVisible();
  });
}
