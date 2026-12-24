import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { openGallery } from './fixtures';

const schedule = (page: Page) => page.locator('vd-schedule').first();
const last = (page: Page) => page.getByTestId('schedule-last');
const view = (page: Page, name: string) =>
  schedule(page).getByRole('radio', { name, exact: true }).check();

/** Drags with the mouse from the centre of `from` by (dx, dy) pixels. */
async function drag(page: Page, from: Locator, dx: number, dy: number, offsetY?: number) {
  await from.scrollIntoViewIfNeeded();
  const box = (await from.boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + (offsetY ?? box.height / 2);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 10 });
  return { x: x + dx, y: y + dy };
}

test.describe('schedule', () => {
  test('switches views, steps between periods and returns to today', async ({ page }) => {
    await openGallery(page, 'schedule');
    const title = schedule(page).locator('.vd-schedule__title');
    await expect(schedule(page).getByRole('radio', { name: 'Тиждень' })).toBeChecked();
    await expect(title).toContainText('19');
    await view(page, 'Місяць');
    await expect(title).toHaveText(/жовтень 2026/i);
    await schedule(page).getByRole('button', { name: 'Наступний період' }).click();
    await expect(title).toHaveText(/листопад 2026/i);
    await schedule(page).getByRole('button', { name: 'Сьогодні' }).click();
    await expect(title).toHaveText(/жовтень 2026/i);
    await view(page, 'Список');
    await expect(schedule(page).locator('.vd-schedule__agenda-day').first()).toContainText(
      '21 жовтня',
    );
  });

  test('month: arrows move between days, PageDown changes month, a day opens the day view', async ({
    page,
  }) => {
    await openGallery(page, 'schedule');
    await view(page, 'Місяць');
    const today = schedule(page).locator('.vd-schedule__day[aria-current="date"]');
    await today.focus();
    await expect(today).toHaveAttribute('tabindex', '0');
    await page.keyboard.press('ArrowRight');
    await expect(
      schedule(page).locator('[data-date="2026-10-22"] .vd-schedule__day'),
    ).toBeFocused();
    await page.keyboard.press('PageDown');
    await expect(schedule(page).locator('.vd-schedule__title')).toHaveText(/листопад/i);
    await expect(
      schedule(page).locator('[data-date="2026-11-22"] .vd-schedule__day'),
    ).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(schedule(page).getByRole('radio', { name: 'День', exact: true })).toBeChecked();
  });

  test('activating an event and clicking empty time emit requests', async ({ page }) => {
    await openGallery(page, 'schedule');
    await schedule(page)
      .getByRole('button', { name: /^Ретро,/ })
      .click();
    await expect(last(page)).toHaveText('Відкрито: Ретро');
    const column = schedule(page).locator('.vd-schedule__column[data-date="2026-10-23"]');
    const box = (await column.boundingBox())!;
    const hour = box.height / 24;
    await column.scrollIntoViewIfNeeded();
    const b = (await column.boundingBox())!;
    await page.mouse.click(b.x + b.width / 2, b.y + hour * 15 + hour / 4);
    await expect(last(page)).toHaveText('Створено: 2026-10-23T15:00');
  });

  test('week: dragging moves an event in 30-minute steps; Escape cancels', async ({ page }) => {
    await openGallery(page, 'schedule');
    const lunch = schedule(page).getByRole('button', { name: /^Обід з командою,/ });
    const grid = schedule(page).locator('.vd-schedule__grid');
    const hour = (await grid.boundingBox())!.height / 24;

    await drag(page, lunch, 0, hour);
    await expect(schedule(page).locator('.vd-schedule__preview')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.mouse.up();
    await expect(schedule(page).locator('.vd-schedule__preview')).toHaveCount(0);
    await expect(last(page)).toHaveText('Ще нічого не сталося');

    await drag(page, lunch, 0, hour);
    await page.mouse.up();
    await expect(last(page)).toHaveText('move: e4 → 2026-10-21T14:00 – 2026-10-21T15:00');
    await expect(schedule(page).getByRole('status')).toContainText('Обід з командою');
  });

  test('week: dragging the bottom edge resizes an event', async ({ page }) => {
    await openGallery(page, 'schedule');
    const retro = schedule(page).getByRole('button', { name: /^Ретро,/ });
    const hour = (await schedule(page).locator('.vd-schedule__grid').boundingBox())!.height / 24;
    const box = (await retro.boundingBox())!;
    await drag(page, retro, 0, hour / 2, box.height - 2);
    await page.mouse.up();
    await expect(last(page)).toHaveText('resize: e8 → 2026-10-24T11:00 – 2026-10-24T12:30');
  });

  test('month: dragging a chip moves the event to another day', async ({ page }) => {
    await openGallery(page, 'schedule');
    await view(page, 'Місяць');
    const chip = schedule(page).getByRole('button', { name: /^Квартальний звіт,/ });
    const target = schedule(page).locator('.vd-schedule__cell[data-date="2026-10-15"]');
    const from = (await chip.boundingBox())!;
    const to = (await target.boundingBox())!;
    await drag(page, chip, to.x + to.width / 2 - (from.x + from.width / 2), 0);
    await expect(target).toHaveAttribute('data-drop-target', '');
    await page.mouse.up();
    await expect(last(page)).toHaveText('move: e13 → 2026-10-15 – 2026-10-15');
  });

  test('read-only schedules never start a drag', async ({ page }) => {
    await openGallery(page, 'schedule');
    const agenda = page.locator('vd-schedule').nth(1);
    await expect(agenda.locator('.vd-schedule__agenda')).toBeVisible();
    await expect(agenda.locator('.vd-schedule__resize')).toHaveCount(0);
  });

  test('narrow month shows event counts and keeps dates accessible', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await openGallery(page, 'schedule');
    await view(page, 'Місяць');
    const views = schedule(page).getByRole('radiogroup');
    await expect(views.getByRole('radio', { name: 'Місяць' })).toBeChecked();
    expect(await views.evaluate((group) => group.scrollWidth <= group.clientWidth)).toBe(true);
    await expect(schedule(page).locator('.vd-schedule__chips').first()).toBeHidden();
    const day = schedule(page).locator('[data-date="2026-10-21"] .vd-schedule__day');
    await expect(day.locator('.vd-schedule__day-count')).toBeVisible();
    await expect(day.locator('.vd-schedule__day-count')).toHaveText('7');
    await expect(day).toHaveAccessibleName(/7 подій$/);
    const empty = schedule(page).locator('[data-date="2026-10-19"] .vd-schedule__day');
    await expect(empty.locator('.vd-schedule__day-count')).toHaveCount(0);
    await expect(empty).toHaveAccessibleName(/0 подій$/);
    const results = await new AxeBuilder({ page }).include('vd-schedule').analyze();
    expect(results.violations).toEqual([]);
  });

  for (const name of ['Місяць', 'Тиждень', 'День', 'Список']) {
    test(`axe: ${name} view`, async ({ page }) => {
      await openGallery(page, 'schedule');
      await view(page, name);
      const results = await new AxeBuilder({ page }).include('vd-schedule').analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test('workshop product: edits, validates and deletes an event with keyboard and axe', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'workshop/schedule', 'dark', 'rtl');
    await page.getByRole('button', { name: 'In product', exact: true }).click();

    const calendar = page.locator('.workshop-example-product vd-schedule:visible');
    const event = calendar.getByRole('button', { name: /Дзвінок: Нова Логістика/ });
    await event.press('Enter');

    const details = page.getByRole('dialog', { name: 'Дзвінок: Нова Логістика', exact: true });
    await expect(details).toBeVisible();
    const viewAxe = await new AxeBuilder({ page }).include('dialog[open]').analyze();
    expect(viewAxe.violations).toEqual([]);

    await details.getByRole('button', { name: 'Редагувати', exact: true }).click();
    const editDialog = page.getByRole('dialog', { name: 'Редагувати подію', exact: true });
    await expect(editDialog).toBeVisible();
    const titleInput = editDialog.getByRole('textbox', { name: 'Назва', exact: true });
    await expect(titleInput).toBeFocused();
    const editAxe = await new AxeBuilder({ page }).include('dialog[open]').analyze();
    expect(editAxe.violations).toEqual([]);

    // Validation keeps the dialog open and preserves the draft.
    await titleInput.fill('   ');
    await editDialog.getByRole('button', { name: 'Зберегти', exact: true }).click();
    await expect(editDialog).toContainText('Введіть назву події.');

    await titleInput.fill('Дзвінок: Нова Логістика (оновлено)');
    await editDialog.getByLabel('Час початку').fill('11:00');
    await editDialog.getByLabel('Час кінця').fill('10:00');
    await editDialog.getByRole('button', { name: 'Зберегти', exact: true }).click();
    await expect(editDialog).toContainText('Кінець має бути пізніше за початок.');

    await editDialog.getByLabel('Час кінця').fill('11:45');
    await editDialog.getByRole('button', { name: 'Зберегти', exact: true }).click();
    await expect(editDialog).toBeHidden();
    await expect(last(page)).toHaveText('Збережено: Дзвінок: Нова Логістика (оновлено)');

    const updated = calendar.getByRole('button', { name: /Дзвінок: Нова Логістика \(оновлено\)/ });
    await expect(updated).toContainText('11:00 – 11:45');

    // Reopen and delete: focus recovers to the schedule period title and Undo Toast restores it.
    await updated.press('Enter');
    await page.getByRole('button', { name: 'Редагувати', exact: true }).click();
    await page.getByRole('button', { name: 'Видалити', exact: true }).click();
    await expect(updated).toHaveCount(0);
    await expect(last(page)).toHaveText('Видалено: Дзвінок: Нова Логістика (оновлено)');
    await expect(calendar.locator('.vd-schedule__title')).toBeFocused();

    const undoToast = page.getByRole('region', { name: 'Сповіщення' });
    await undoToast.getByRole('button', { name: 'Повернути', exact: true }).click();
    await expect(updated).toBeVisible();
    await expect(last(page)).toHaveText('Повернуто: Дзвінок: Нова Логістика (оновлено)');
  });

  test('workshop product: clicking an empty time slot opens the create event form', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'workshop/schedule', 'light');
    await page.getByRole('button', { name: 'In product', exact: true }).click();

    const calendar = page.locator('.workshop-example-product vd-schedule:visible');
    await calendar.getByRole('radio', { name: 'День', exact: true }).check();
    const column = calendar.locator('.vd-schedule__column[data-date="2026-10-21"]');
    await column.scrollIntoViewIfNeeded();
    const box = (await column.boundingBox())!;
    const hour = box.height / 24;
    await page.mouse.click(box.x + box.width / 2, box.y + hour * 15 + hour / 4);

    const createDialog = page.getByRole('dialog', { name: 'Нова подія', exact: true });
    await expect(createDialog).toBeVisible();
    await expect(createDialog.getByLabel('Час початку')).toHaveValue('15:00');
    await expect(createDialog.getByLabel('Час кінця')).toHaveValue('15:30');
    const createAxe = await new AxeBuilder({ page }).include('dialog[open]').analyze();
    expect(createAxe.violations).toEqual([]);

    await createDialog.getByRole('textbox', { name: 'Назва', exact: true }).fill('Синк команди');
    await createDialog.getByRole('button', { name: 'Зберегти', exact: true }).click();
    await expect(createDialog).toBeHidden();
    await expect(last(page)).toHaveText('Створено: Синк команди');
    await expect(calendar.getByRole('button', { name: /^Синк команди,/ })).toBeVisible();
  });
});
