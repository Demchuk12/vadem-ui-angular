import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openGallery } from './fixtures';

test('builds a nested query and restores sibling focus using only the keyboard', async ({
  page,
}) => {
  await openGallery(page, 'filter-builder');
  const root = page.getByRole('group', { name: 'Новий фільтр', exact: true });
  const add = root.getByRole('button', { name: 'Додати умову' }).first();
  const key = (key: string) => page.keyboard.press(key);
  await add.focus();
  await key('Enter');
  const field = root.getByRole('combobox', { name: 'Поле' }).first();
  await expect(field).toBeFocused();
  await key('Enter');
  await key('ArrowDown');
  await key('Enter');
  await expect(field).toContainText('Сума');
  await key('Tab');
  await key('Tab');
  await page.keyboard.type('500');
  await expect(root.getByRole('spinbutton')).toHaveValue('500');
  await key('Tab');
  await key('Tab');
  await key('Tab');
  await expect(root.getByRole('button', { name: 'Додати групу' })).toBeFocused();
  await key('Enter');
  const nested = root.getByRole('group', { name: 'Група 2', exact: true });
  await expect(nested.getByRole('combobox', { name: 'Поле' })).toBeFocused();
  await key('Shift+Tab');
  await key('ArrowRight');
  await expect(nested.getByRole('radio', { name: 'Будь-яка умова' })).toBeChecked();
  await key('Tab');
  await key('Tab');
  await key('Tab');
  await page.keyboard.type('Київ');
  await expect(nested.getByRole('textbox')).toHaveValue('Київ');
  await key('Tab');
  await key('Tab');
  await key('Enter');
  await expect(nested.getByRole('combobox', { name: 'Поле' }).last()).toBeFocused();
  await key('Tab');
  await key('Tab');
  await page.keyboard.type('Львів');
  const buttons = nested.getByRole('button', { name: /Видалити умову/ });
  await key('Shift+Tab');
  await key('Shift+Tab');
  await key('Shift+Tab');
  await expect(buttons.first()).toBeFocused();
  await key('Enter');
  await expect(buttons.first()).toBeFocused();
  await expect(nested.getByRole('textbox')).toHaveValue('Львів');
  await key('Enter');
  await expect(nested.getByRole('button', { name: 'Додати умову' })).toBeFocused();
});

for (const theme of ['dark', 'light'] as const) {
  test('axe ' + theme, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'filter-builder', theme);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .exclude('[aria-disabled="true"]')
      .analyze();
    expect(results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  });
}

for (const dir of ['ltr', 'rtl']) {
  test('fits 320px ' + dir, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await openGallery(page, 'filter-builder', 'dark', dir);
    const rtl = page.getByRole('group', { name: 'Справа наліво' });
    await expect(rtl).toHaveCSS('direction', 'rtl');
    await expect(rtl.getByRole('combobox', { name: 'Поле' }).first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
    expect(
      await page
        .locator('vd-filter-builder')
        .evaluateAll((nodes) => nodes.every((n) => n.scrollWidth <= n.clientWidth)),
    ).toBe(true);
  });
}
