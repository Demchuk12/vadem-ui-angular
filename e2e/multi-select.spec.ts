import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { leaveKey, checkWheelScroll, expectActiveOption, openGallery } from './fixtures';

test('keyboard toggles multiple values without closing or changing selection on Tab', async ({
  page,
}) => {
  await openGallery(page, 'multi-select');
  const input = page.getByRole('combobox', { name: 'Міста', exact: true });
  const control = page.locator('vd-multi-select').first();
  await input.focus();
  await input.press('ArrowDown');
  const list = page.getByRole('listbox');
  await expect(list).toHaveAttribute('aria-multiselectable', 'true');
  await input.press('ArrowDown');
  await input.press('ArrowDown');
  await expect(list.locator('[data-active]')).toHaveText('Луцьк');
  await input.press('Enter');
  await expect(control.getByRole('button', { name: 'Видалити Луцьк' })).toBeVisible();
  await expect(input).toBeFocused();
  await expect(list).toBeVisible();
  await input.press('ArrowDown');
  await expect(list.locator('[data-active]')).toHaveText('Кам’янець-Подільський');
  await input.press('Tab');
  await expect(list).toBeHidden();
  await expect(control.getByRole('button', { name: /Видалити/ })).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Перевірити', exact: true })).toBeFocused();
});

test('pointer toggles, search matches apostrophes, no matches clears active descendant', async ({
  page,
}) => {
  await openGallery(page, 'multi-select');
  const input = page.getByRole('combobox', { name: 'Міста', exact: true });
  await input.click();
  await page.getByRole('option', { name: 'Луцьк', exact: true }).click();
  await expect(input).toBeFocused();
  await expect(page.getByRole('listbox')).toBeVisible();
  await input.fill("кам'ян под");
  await expect(page.getByRole('listbox').getByRole('option')).toHaveCount(1);
  await input.press('Enter');
  await expect(page.getByRole('listbox').getByRole('option')).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await input.fill('zzzz');
  await expect(input).not.toHaveAttribute('aria-activedescendant');
  await expect(page.getByText('Міст не знайдено')).toBeVisible();
  await input.press('Escape');
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
  await expect(page.getByRole('button', { name: 'Видалити Кам’янець-Подільський' })).toBeVisible();
});

test('removal keeps focus, Backspace respects query, reset and validation work', async ({
  page,
}) => {
  await openGallery(page, 'multi-select');
  const input = page.getByRole('combobox', { name: 'Міста', exact: true });
  await page.getByRole('button', { name: 'Видалити Київ', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(input).toBeFocused();
  await expect(page.getByRole('button', { name: 'Видалити Київ', exact: true })).toHaveCount(0);
  await input.fill('л');
  await input.press('Backspace');
  await expect(page.getByRole('button', { name: 'Видалити Львів', exact: true })).toBeVisible();
  await input.press('Backspace');
  await expect(page.getByRole('button', { name: 'Видалити Львів', exact: true })).toHaveCount(0);
  // Multi-select stays open after selection; dismiss it before using form actions.
  await input.press('Escape');
  await page.getByRole('button', { name: 'Перевірити', exact: true }).click();
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Оберіть хоча б одне місто')).toBeVisible();
  await input.fill('ки');
  await input.press('Enter');
  await expect(input).not.toHaveAttribute('aria-invalid');
  await input.press('Escape');
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Скинути', exact: true }).click();
  await expect(
    page.locator('vd-multi-select').first().locator('.vd-multi-select__chip'),
  ).toHaveCount(0);
});

test('disabled values cannot be toggled and outside press dismisses', async ({ page }) => {
  await openGallery(page, 'multi-select');
  await expect(page.getByRole('combobox', { name: 'Недоступний вибір' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Видалити Безпека' })).toBeDisabled();
  const input = page.getByRole('combobox', { name: 'Міста', exact: true });
  await input.click();
  const disabled = page.getByRole('option', { name: /Дніпро/ });
  await disabled.click({ force: true });
  await expect(disabled).toHaveAttribute('aria-selected', 'false');
  await page.mouse.click(5, 300);
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('listbox')).toBeHidden();
});

test('Signal Forms value and touch state synchronize with the control', async ({ page }) => {
  await openGallery(page, 'multi-select');
  const input = page.getByRole('combobox', { name: 'Канали', exact: true });
  await page.getByRole('button', { name: 'Видалити Email', exact: true }).click();
  await input.press(leaveKey());
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await input.fill('email');
  await input.press('Enter');
  await expect(page.getByRole('button', { name: 'Видалити Email', exact: true })).toBeVisible();
  await expect(input).not.toHaveAttribute('aria-invalid');
});

for (const theme of ['dark', 'light'] as const) {
  test(`axe, focus and hover screenshots (${theme})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'multi-select', theme);
    const pageResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .exclude('[aria-disabled="true"]')
      .analyze();
    expect(
      pageResults.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
    ).toEqual([]);
    const input = page.getByRole('combobox', { name: 'Міста', exact: true });
    await input.focus();
    await input.press('ArrowDown');
    await page.getByRole('option', { name: 'Луцьк', exact: true }).hover();
    await expect(page.locator('[role=option][data-active]')).toHaveText('Луцьк');
    const results = await new AxeBuilder({ page })
      .include('vd-multi-select')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .exclude('[aria-disabled="true"]')
      .analyze();
    expect(
      results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
    ).toEqual([]);
    await page.screenshot({ path: `screenshots/multi-select-${theme}-open.png`, fullPage: true });
    const field = page.locator('.vd-multi-select__field').first();
    await field.screenshot({ path: `screenshots/multi-select-${theme}-focus.png` });
    await input.press('Escape');
    const remove = page.getByRole('button', { name: 'Видалити Київ', exact: true });
    await remove.focus();
    await expect(remove).toBeFocused();
    await field.screenshot({ path: `screenshots/multi-select-${theme}-remove-focus.png` });
    await remove.hover();
    await field.screenshot({ path: `screenshots/multi-select-${theme}-hover.png` });
  });
}

test('RTL and long labels fit at 320px, text zoom and forced colors remain usable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' });
  await openGallery(page, 'multi-select', 'light', 'rtl');
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  const control = page
    .locator('vd-multi-select')
    .filter({ has: page.getByRole('combobox', { name: 'الفرق' }) });
  const input = control.getByRole('combobox');
  await input.focus();
  await input.press('ArrowDown');
  await input.press('Enter');
  await expect(page.getByRole('listbox')).toBeVisible();
  await input.press('Escape');
  const overflow = await page
    .locator('vd-multi-select')
    .evaluateAll((controls) =>
      controls.some((control) => control.scrollWidth > control.clientWidth),
    );
  expect(overflow).toBe(false);
  await page.screenshot({
    path: 'screenshots/multi-select-320-rtl-forced-colors.png',
    fullPage: true,
  });
});

for (const theme of ['dark', 'light'] as const) {
  test(`mobile (< 40rem) opens as a bottom sheet while keeping search active (${theme})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'multi-select', theme);
    const input = page.getByRole('combobox', { name: 'Міста', exact: true });
    await input.click();
    const list = page.getByRole('listbox');
    await expect(list).toBeVisible();
    const box = await list.boundingBox();
    const layoutWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(box).not.toBeNull();
    expect(box!.x).toBeLessThanOrEqual(1);
    expect(Math.abs(box!.width - layoutWidth)).toBeLessThanOrEqual(2);
    expect(Math.abs(box!.y + box!.height - 900)).toBeLessThanOrEqual(2);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .exclude('[aria-disabled="true"]')
      .analyze();
    expect(
      results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
    ).toEqual([]);

    await page.screenshot({ path: `screenshots/multi-select-mobile-sheet-${theme}.png` });

    await input.fill('луц');
    await expect(list.getByRole('option')).toHaveCount(1);
    await list.getByRole('option', { name: 'Луцьк' }).click();
    await expect(input).toBeFocused();
    await expect(list).toBeVisible();
    await expect(page.getByRole('button', { name: 'Видалити Луцьк' })).toBeVisible();

    await page.mouse.click(20, 80);
    await expect(list).toBeHidden();
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  });
}

for (const theme of ['dark', 'light'] as const) {
  test(`keyboard bulk selection and creation with open-list axe (${theme})`, async ({ page }) => {
    // axe would measure the contrast of a list that is still fading in.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'multi-select', theme);
    const input = page.getByRole('combobox', { name: 'Дні доставки' });
    const list = page.locator('[role=listbox]:popover-open');
    const checkOpen = async () => {
      await expect(list).toBeVisible();
      const results = await new AxeBuilder({ page })
        .include('vd-multi-select[data-open]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    };
    await input.press('ArrowDown');
    await expect(list.locator('[data-active]')).toHaveText('Понеділок');
    await input.press('ArrowUp');
    await expect(list.locator('[data-active]')).toHaveText('Вибрати всі');
    await checkOpen();
    await input.press('Enter');
    await expect(page.locator('vd-multi-select[data-open] .vd-multi-select__chip')).toHaveCount(3);
    await expect(list.getByRole('option', { name: 'Четвер' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await input.fill('пон');
    await expect(list.getByRole('option', { name: 'Вибрати всі' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await input.press('Enter');
    await expect(page.locator('vd-multi-select[data-open] .vd-multi-select__chip')).toHaveCount(2);
    await input.press('Escape');
    const tags = page.getByRole('combobox', { name: 'Мітки' });
    await tags.fill('  Терм  ');
    await tags.press('ArrowDown');
    await expect(list.locator('[data-active]')).toHaveText('Додати «Терм»');
    await checkOpen();
    await tags.press('Enter');
    await expect(tags).toHaveValue('');
    await expect(tags).toBeFocused();
    await expect(list.getByRole('option', { name: 'Терм', exact: true })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });
}

test('remote multi-select keeps the picked label across result sets', async ({ page }) => {
  await openGallery(page, 'multi-select');
  const input = page.getByRole('combobox', { name: 'Пункти видачі' });
  await input.fill('Льв');
  await expect(page.getByRole('option', { name: 'Львів' })).toBeVisible();
  await input.press('Enter');
  await input.fill('Одеса');
  await expect(page.getByRole('option', { name: 'Одеса' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Вилучити Львів' })).toBeVisible();
});

test('10,000 items keep keyboard targets visible and wheel scrolling bounded', async ({ page }) => {
  await openGallery(page, 'multi-select');
  const control = page.getByRole('combobox', { name: 'Відділення', exact: true });
  const list = page.locator('vd-multi-select[data-open] [role=listbox]');
  await control.press('ArrowUp');
  await expectActiveOption(control, 'Відділення №10000');
  await control.press('PageUp');
  await expectActiveOption(control, 'Відділення №9990');
  await control.press('Escape');
  await control.click();
  await expectActiveOption(control, 'Відділення №1');
  for (const [key, label] of [
    ['PageDown', 'Відділення №11'],
    ['PageUp', 'Відділення №1'],
    ['ArrowUp', 'Вибрати всі'],
    ['PageDown', 'Відділення №10'],
  ]) {
    await control.press(key);
    await expectActiveOption(control, label);
    expect(await list.locator('[role=option]').count()).toBeLessThan(60);
  }
  const results = await new AxeBuilder({ page })
    .include('vd-multi-select[data-open]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
  await checkWheelScroll(page, control, list);
  const all = list.getByRole('option', { name: 'Вибрати всі' });
  await all.click();
  await expect(all).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('vd-multi-select[data-open] [role=status]').first()).toHaveText(
    'Обрано: 10000',
  );
  await control.press('Enter');
  await expect(all).toHaveAttribute('aria-selected', 'false');
  await control.fill('9999');
  await expectActiveOption(control, 'Відділення №9999');
  await expect(list.getByRole('option')).toHaveCount(2);
});
