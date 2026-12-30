import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { Page } from '@playwright/test';
import { checkWheelScroll, expectActiveOption, openGallery } from './fixtures';

/** Playwright can't `press` Cyrillic keys; real layouts send keydown with key="л". */
async function typeKey(page: Page, key: string) {
  await page.evaluate((k) => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }),
    );
  }, key);
}

test.describe('select', () => {
  test('a narrow trigger keeps keyboard focus when reopened by pointer', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 960 });
    await openGallery(page, 'select');
    const select = page.getByRole('combobox', { name: 'Місто' });
    await select.click();
    await page.getByRole('option', { name: 'Львів' }).click();
    await expect(select).toHaveAttribute('aria-expanded', 'false');
    await select.click();
    await expect(select).toBeFocused();
    await page.keyboard.press('Home');
    await expect(page.locator('[role=option][data-active]')).toHaveText('Київ');
  });

  test('keyboard: open, move, typeahead, choose; focus stays on the trigger', async ({ page }) => {
    await openGallery(page, 'select');
    const select = page.getByRole('combobox', { name: 'Місто' });
    await select.focus();
    await page.keyboard.press('ArrowDown');
    await expect(select).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('listbox')).toBeVisible();
    await typeKey(page, 'л');
    await expect(page.locator('[role=option][data-active]')).toHaveText('Львів');
    await page.keyboard.press('Enter');
    await expect(select).toHaveAttribute('aria-expanded', 'false');
    await expect(select).toContainText('Львів');
    await expect(select).toBeFocused();
    await expect(page.getByText('city: lviv')).toBeVisible();
  });

  test('mouse: click opens, option click chooses, outside click dismisses', async ({ page }) => {
    await openGallery(page, 'select');
    const select = page.getByRole('combobox', { name: 'Роль' });
    await select.click();
    await page.getByRole('option', { name: 'Адміністратор' }).click();
    await expect(select).toContainText('Адміністратор');
    await select.click();
    await expect(page.getByRole('listbox')).toBeVisible();
    await select.click();
    await expect(page.getByRole('listbox')).toBeHidden();
    await select.click();
    // The outside click must land after the popup is open, or it dismisses nothing.
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.mouse.click(5, 300);
    await expect(page.getByRole('listbox')).toBeHidden();
    await expect(select).toHaveAttribute('aria-expanded', 'false');
  });

  test('Escape closes without changing the value', async ({ page }) => {
    await openGallery(page, 'select');
    const select = page.getByRole('combobox', { name: 'Роль' });
    await select.focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('listbox')).toBeHidden();
    await expect(select).toContainText('Учасник');
  });

  test('Tab commits the active select option and moves focus onward', async ({ page }) => {
    await openGallery(page, 'select');
    const select = page.getByRole('combobox', { name: 'Роль' });
    await select.focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Home');
    await expect(page.locator('[role=option][data-active]')).toHaveText('Власник');
    await page.keyboard.press('Tab');
    await expect(select).toContainText('Власник');
    await expect(select).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('button', { name: 'Перевірити', exact: true })).toBeFocused();
    await expect(page.getByText(/role: owner/)).toBeVisible();
  });

  test('Tab discards a combobox query without selecting its active match', async ({ page }) => {
    await openGallery(page, 'select');
    const input = page.getByRole('combobox', { name: 'Населений пункт' });
    await input.fill('кам под');
    await page.keyboard.press('Enter');
    await expect(input).toHaveValue('Кам’янець-Подільський');
    await input.fill('рів');
    await expect(page.locator('[role=option][data-active]')).toHaveText('Рівне');
    await page.keyboard.press('Tab');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(input).toHaveValue('Кам’янець-Подільський');
    await expect(input).not.toBeFocused();
    await expect(page.getByText('town: Кам’янець-Подільський')).toBeVisible();
  });

  test('required error appears after leaving the field', async ({ page }) => {
    await openGallery(page, 'select');
    await page.getByRole('combobox', { name: 'Місто' }).focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('combobox', { name: 'Місто' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    await expect(page.getByText('Оберіть місто').last()).toBeVisible();
  });

  test('combobox filters and picks with arrows', async ({ page }) => {
    await openGallery(page, 'select');
    const input = page.getByRole('combobox', { name: 'Населений пункт' });
    await input.fill('кам под');
    await expect(page.getByRole('listbox').getByRole('option')).toHaveCount(1);
    await page.keyboard.press('Enter');
    await expect(input).toHaveValue('Кам’янець-Подільський');
    await input.fill('zzz');
    await expect(page.getByText('Нічого не знайдено')).toBeVisible();
    await input.blur();
    await expect(input).toHaveValue('Кам’янець-Подільський');
  });

  test('remote search retries after failure and keeps the chosen label across result changes', async ({
    page,
  }) => {
    await openGallery(page, 'select');
    const input = page.getByRole('combobox', { name: 'Учасник' });
    const section = page.getByRole('region', { name: 'Remote search' });
    const status = section.getByRole('status');
    await expect(input).toHaveValue('Олена Коваль');
    await input.click();
    await expect(section.getByRole('listbox')).toHaveAttribute('aria-busy', 'true');
    await input.fill('error');
    await expect(status).toContainText('Не вдалося');
    await input.fill('Остап Кузьменко');
    await expect(section.getByRole('option', { name: 'Остап Кузьменко' })).toBeVisible();
    await input.press('Enter');
    await expect(input).toHaveValue('Остап Кузьменко');
    await input.press('ArrowDown');
    await expect(section.getByRole('option')).toHaveCount(10);
    await expect(input).toHaveValue('Остап Кузьменко');
    await input.fill('xyz');
    await expect(status).toHaveText('Нікого не знайдено');
    await input.press('Enter');
    await expect(input).toHaveValue('Остап Кузьменко');
    await expect(status).toBeEmpty();
  });

  test('a long value truncates instead of widening its container', async ({ page }) => {
    await openGallery(page, 'select');
    const panel = page.locator('.demo-panel', { hasText: 'Тарифний план' });
    const fits = await panel.evaluate((el) => el.scrollWidth <= el.clientWidth);
    expect(fits).toBe(true);
  });

  test('axe with the listbox open', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'select');
    await page.getByRole('combobox', { name: 'Місто' }).click();
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.waitForTimeout(300);
    const results = await new AxeBuilder({ page })
      .include('vd-select')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  for (const theme of ['dark', 'light'] as const) {
    test(`mobile (< 40rem) opens as a bottom sheet with light dismiss and axe (${theme})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openGallery(page, 'select', theme);
      const select = page.getByRole('combobox', { name: 'Місто' });
      await select.click();
      const list = page.getByRole('listbox');
      await expect(list).toBeVisible();
      const box = await list.boundingBox();
      const layoutWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(box).not.toBeNull();
      expect(box!.x).toBeLessThanOrEqual(1);
      expect(Math.abs(box!.width - layoutWidth)).toBeLessThanOrEqual(2);
      expect(Math.abs(box!.y + box!.height - 900)).toBeLessThanOrEqual(2);

      const results = await new AxeBuilder({ page })
        .include('vd-select')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);

      await page.screenshot({ path: `screenshots/select-mobile-sheet-${theme}.png` });

      await page.mouse.click(20, 80);
      await expect(list).toBeHidden();
      await expect(select).toHaveAttribute('aria-expanded', 'false');

      await select.click();
      await expect(list).toBeVisible();
      await page.getByRole('option', { name: 'Одеса' }).click();
      await expect(select).toContainText('Одеса');
      await expect(list).toBeHidden();
      await expect(select).toBeFocused();
    });
  }
});

test.describe('menu', () => {
  test('keyboard: open on first, loop, typeahead, Escape returns focus', async ({ page }) => {
    await openGallery(page, 'menu');
    const trigger = page.getByRole('button', { name: 'Дії з проєктом' });
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    const menu = page.getByRole('menu', { name: 'Дії з проєктом' });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('menuitem', { name: /Редагувати/ })).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(menu.getByRole('menuitem', { name: /Видалити/ })).toBeFocused();
    await typeKey(page, 'д');
    await expect(menu.getByRole('menuitem', { name: /Дублювати/ })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('activating an item runs it and closes', async ({ page }) => {
    await openGallery(page, 'menu');
    await page.getByRole('button', { name: 'Дії з проєктом' }).click();
    await page.getByRole('menuitem', { name: /Дублювати/ }).click();
    await expect(page.getByRole('menu')).toBeHidden();
    await expect(page.getByText('Скопійовано')).toBeVisible();
  });

  test('disabled items are skipped and do nothing', async ({ page }) => {
    await openGallery(page, 'menu');
    await page.getByRole('button', { name: 'Дії з проєктом' }).focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: /Видалити/ })).toBeFocused();
  });

  test('axe with the menu open', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'menu');
    await page.getByRole('button', { name: 'Дії з проєктом' }).click();
    await page.waitForTimeout(300);
    const results = await new AxeBuilder({ page })
      .include('[role=menu]')
      .exclude('[aria-disabled="true"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
    ).toEqual([]);
  });
});

test.describe('select inside a modal dialog', () => {
  test('Escape closes only the list; choosing keeps the dialog open; focus returns to the trigger', async ({
    page,
  }) => {
    await openGallery(page, 'dialog');
    await page.getByRole('button', { name: 'Редагувати профіль' }).click();
    const dialog = page.getByRole('dialog', { name: 'Редагувати профіль' });
    const select = dialog.getByRole('combobox', { name: 'Роль у просторі' });
    await select.focus();
    await page.keyboard.press('ArrowDown');
    const list = page.getByRole('listbox');
    await expect(list).toBeVisible();
    // The list must render above the modal and inside the viewport.
    const box = (await list.boundingBox())!;
    const view = page.viewportSize()!;
    expect(box.y + box.height).toBeLessThanOrEqual(view.height);
    expect(await list.evaluate((el) => !!el.checkVisibility())).toBe(true);

    await page.keyboard.press('Escape');
    await expect(list).toBeHidden();
    await expect(dialog).toBeVisible();
    await expect(select).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(select).toContainText('Спостерігач');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
});

test('object values and the none option work from both keyboards', async ({ page }) => {
  await openGallery(page, 'select');
  const section = page.locator('section[aria-labelledby="objects"]');
  const trigger = section.getByRole('combobox', { name: 'Офіс', exact: true });
  const search = section.getByRole('combobox', { name: 'Пошук офісу' });
  await expect(trigger).toHaveText('Київ');
  await trigger.press('Home');
  const none = section.getByRole('option', { name: 'Без офісу' });
  await expect(trigger).toHaveAttribute('aria-activedescendant', (await none.getAttribute('id'))!);
  const results = await new AxeBuilder({ page })
    .include('section[aria-labelledby="objects"]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
  await trigger.press('Enter');
  await expect(search).toHaveValue('Без офісу');
  await search.fill('Льв');
  await search.press('Enter');
  await expect(trigger).toHaveText('Львів');
});

test('10,000 items keep keyboard targets visible and wheel scrolling bounded', async ({ page }) => {
  await openGallery(page, 'select');
  const control = page.getByRole('combobox', { name: 'Відділення', exact: true });
  await control.click();
  const list = page.locator('vd-select[data-open] [role=listbox]');
  await expectActiveOption(control, 'Відділення №9001');
  for (const [key, label] of [
    ['End', 'Відділення №10000'],
    ['ArrowUp', 'Відділення №9999'],
    ['Home', 'Відділення №1'],
    ['PageDown', 'Відділення №11'],
  ]) {
    await control.press(key);
    await expectActiveOption(control, label);
    expect(await list.locator('[role=option]').count()).toBeLessThan(60);
  }
  const results = await new AxeBuilder({ page })
    .include('vd-select[data-open]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
  await checkWheelScroll(page, control, list);
  await control.press('Home');
  await expectActiveOption(control, 'Відділення №1');
  await control.press('Enter');
  await expect(control).toContainText('Відділення №1');
  const search = page.getByRole('combobox', { name: 'Пошук відділення' });
  await search.fill('9999');
  await expectActiveOption(search, 'Відділення №9999');
  await expect(page.getByRole('listbox').getByRole('option')).toHaveCount(1);
  await search.press('Enter');
  await expect(search).toHaveValue('Відділення №9999');
});
