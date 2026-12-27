import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { browserIs, openGallery, type Theme } from './fixtures';

const schedule = (page: Page) => page.locator('vd-schedule').first();
const resSchedule = (page: Page) => page.getByTestId('schedule-resources');
const resLast = (page: Page) => page.getByTestId('schedule-resources-last');
const last = (page: Page) => page.getByTestId('schedule-last');
const view = (page: Page, name: string, target: Locator = schedule(page)) =>
  target.getByRole('radio', { name, exact: true }).check();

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

  test('resources: day columns, per-resource overlap, now line and accessible names across views', async ({
    page,
  }) => {
    await openGallery(page, 'schedule');
    const cal = resSchedule(page);
    await cal.scrollIntoViewIfNeeded();

    const headers = cal.locator('.vd-schedule__resource');
    await expect(headers).toHaveText([
      'Олена Коваленко',
      'Тарас Бондар',
      'Переговорна «Говерла»',
      'Зала «Карпати»',
      'Без призначення',
    ]);
    await expect(cal.locator('.vd-schedule__allday-cell')).toHaveCount(5);
    await expect(cal.locator('.vd-schedule__now')).toHaveCount(5);

    // Overlap is computed per resource: Olena has 2 overlapping blocks, Taras has 1 at the same hour.
    const olenaMeeting = cal.getByRole('button', { name: /Переговори з клієнтом/ });
    const tarasInterview = cal.getByRole('button', { name: /Технічне інтерв’ю/ });
    await expect(olenaMeeting).toHaveCSS('--vd-schedule-cols', '2');
    await expect(tarasInterview).toHaveCSS('--vd-schedule-cols', '1');
    await expect(olenaMeeting).toHaveAccessibleName(/Олена Коваленко$/);

    // Week, month and agenda keep standard layouts while exposing resource names accessibly.
    await view(page, 'Тиждень', cal);
    await expect(cal.locator('.vd-schedule__resource')).toHaveCount(0);
    await expect(cal.locator('.vd-schedule__column')).toHaveCount(7);
    await expect(cal.getByRole('button', { name: /Переговори з клієнтом/ })).toHaveAccessibleName(
      /Олена Коваленко$/,
    );

    await view(page, 'Місяць', cal);
    await expect(cal.locator('.vd-schedule__cell')).toHaveCount(42);
    await expect(cal.getByRole('button', { name: /Чергування підтримки/ })).toHaveAccessibleName(
      /Без призначення$/,
    );

    await view(page, 'Список', cal);
    await expect(cal.locator('.vd-schedule__agenda')).toBeVisible();
    await expect(cal.getByRole('button', { name: /Демонстрація релізу/ })).toHaveAccessibleName(
      /Переговорна «Говерла»/,
    );
  });

  test('resources: sideways drag moves timed and all-day events, announces and removes empty unassigned column', async ({
    page,
  }) => {
    await openGallery(page, 'schedule');
    const cal = resSchedule(page);
    await cal.scrollIntoViewIfNeeded();

    // Drag sideways to another resource; Escape cancels and keeps focus on the event.
    const demo = cal.getByRole('button', { name: /Демонстрація релізу/ });
    const roomB = cal.locator('.vd-schedule__column[data-resource="room-b"]');
    const fromDemo = (await demo.boundingBox())!;
    const toRoomB = (await roomB.boundingBox())!;
    const dx = toRoomB.x + toRoomB.width / 2 - (fromDemo.x + fromDemo.width / 2);

    await drag(page, demo, dx, 0);
    await expect(roomB.locator('.vd-schedule__preview')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.mouse.up();
    await expect(demo).toBeFocused();
    await expect(cal.getByRole('status')).toContainText('Зміну скасовано: Демонстрація релізу');

    // Complete sideways move.
    await drag(page, demo, dx, 0);
    await page.mouse.up();
    await expect(resLast(page)).toHaveText(
      'move: re5 → 2026-10-21T13:00 – 2026-10-21T14:30 [room-b]',
    );
    await expect(cal.getByRole('status')).toContainText('Зала «Карпати»');
    await expect(roomB.getByRole('button', { name: /Демонстрація релізу/ })).toBeVisible();

    // Move both unassigned events to assigned columns; unassigned column disappears.
    const unassignedTimed = cal.getByRole('button', { name: /Запит без відповідального/ });
    await unassignedTimed.scrollIntoViewIfNeeded();
    const fromUnassigned = (await unassignedTimed.boundingBox())!;
    const targetB = (await roomB.boundingBox())!;
    await drag(
      page,
      unassignedTimed,
      targetB.x + targetB.width / 2 - (fromUnassigned.x + fromUnassigned.width / 2),
      0,
    );
    await page.mouse.up();
    await expect(resLast(page)).toContainText('[room-b]');

    const unassignedAllDay = cal.getByRole('button', { name: /Чергування підтримки/ });
    await unassignedAllDay.scrollIntoViewIfNeeded();
    const roomAAllDay = cal.locator('.vd-schedule__allday-cell[data-resource="room-a"]');
    const fromAllDay = (await unassignedAllDay.boundingBox())!;
    const toAllDay = (await roomAAllDay.boundingBox())!;
    await drag(
      page,
      unassignedAllDay,
      toAllDay.x + toAllDay.width / 2 - (fromAllDay.x + fromAllDay.width / 2),
      0,
    );
    await expect(roomAAllDay).toHaveAttribute('data-drop-target', '');
    await page.mouse.up();
    await expect(cal.locator('.vd-schedule__resource[data-unassigned]')).toHaveCount(0);
  });

  test('selectable: click activates slot, vertical drag down/up creates range, Escape cancels, keyboard form creates', async ({
    page,
  }) => {
    await openGallery(page, 'schedule');
    const cal = resSchedule(page);
    await cal.scrollIntoViewIfNeeded();

    const roomB = cal.locator('.vd-schedule__column[data-resource="room-b"]');
    const box = (await roomB.boundingBox())!;
    const hour = box.height / 24;

    // Press without movement stays slotActivate.
    await page.mouse.click(box.x + box.width / 2, box.y + hour * 9 + hour / 4);
    await expect(resLast(page)).toHaveText('slotActivate: 2026-10-21 09:00 [room-b]');

    // Drag downwards then cancel with Escape.
    const x = box.x + box.width / 2;
    await page.mouse.move(x, box.y + hour * 10 + 4);
    await page.mouse.down();
    await page.mouse.move(x, box.y + hour * 12, { steps: 8 });
    await expect(cal).toHaveAttribute('data-state', 'selecting');
    await expect(roomB.locator('.vd-schedule__preview')).toContainText('10:00');
    await page.keyboard.press('Escape');
    await page.mouse.up();
    await expect(cal).toHaveAttribute('data-state', 'idle');
    await expect(roomB.locator('.vd-schedule__preview')).toHaveCount(0);
    await expect(resLast(page)).toHaveText('slotActivate: 2026-10-21 09:00 [room-b]');

    // Drag downwards and release emits slotSelect.
    await page.mouse.move(x, box.y + hour * 10 + 4);
    await page.mouse.down();
    await page.mouse.move(x, box.y + hour * 11.5, { steps: 8 });
    await page.mouse.up();
    await expect(resLast(page)).toHaveText('slotSelect: 2026-10-21 10:00–11:30 [room-b]');

    // Drag upwards works too.
    await page.mouse.move(x, box.y + hour * 14 + 4);
    await page.mouse.down();
    await page.mouse.move(x, box.y + hour * 12.5, { steps: 8 });
    await page.mouse.up();
    await expect(resLast(page)).toHaveText('slotSelect: 2026-10-21 12:30–14:00 [room-b]');

    // Keyboard alternative: open the application's create form from the toolbar button.
    const addButton = page.getByRole('button', { name: 'Нова подія', exact: true });
    await addButton.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Нова подія ресурсу', exact: true });
    await expect(dialog).toBeVisible();
    const titleInput = dialog.getByRole('textbox', { name: 'Назва', exact: true });
    await expect(titleInput).toBeFocused();
    await titleInput.fill('Зустріч із партнером');
    await dialog.getByRole('button', { name: 'Створити', exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(addButton).toBeFocused();
    await expect(resLast(page)).toHaveText('Створено формою: Зустріч із партнером (olena)');
    await expect(cal.getByRole('button', { name: /Зустріч із партнером/ })).toBeVisible();
  });

  for (const theme of ['dark', 'light'] as Theme[]) {
    test(`resources 320px and axe (${theme})`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openGallery(page, 'schedule', theme);
      const cal = resSchedule(page);
      await cal.scrollIntoViewIfNeeded();
      const timegrid = cal.locator('.vd-schedule__timegrid');
      await expect
        .poll(() => timegrid.evaluate((el) => el.scrollWidth > el.clientWidth))
        .toBe(true);
      await timegrid.evaluate((el) => (el.scrollLeft = 140));
      const gridBox = (await timegrid.boundingBox())!;
      const hoursBox = (await cal.locator('.vd-schedule__hours').boundingBox())!;
      expect(Math.abs(hoursBox.x - gridBox.x)).toBeLessThan(4);
      const results = await new AxeBuilder({ page })
        .include('[data-testid="schedule-resources"]')
        .analyze();
      expect(results.violations).toEqual([]);
    });

    test(`resources RTL and axe (${theme})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openGallery(page, 'schedule', theme, 'rtl');
      const cal = resSchedule(page);
      await cal.scrollIntoViewIfNeeded();
      const firstHeader = (await cal.locator('.vd-schedule__resource').first().boundingBox())!;
      const secondHeader = (await cal.locator('.vd-schedule__resource').nth(1).boundingBox())!;
      expect(firstHeader.x).toBeGreaterThan(secondHeader.x);
      const results = await new AxeBuilder({ page })
        .include('[data-testid="schedule-resources"]')
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
});

test.describe('schedule on touch', () => {
  test.use({ hasTouch: true, viewport: { width: 1280, height: 900 } });

  const sessions = new Map<Page, import('@playwright/test').CDPSession>();
  async function touch(
    page: Page,
    type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
    points: { x: number; y: number; id?: number }[],
  ) {
    const cdp = sessions.get(page) ?? (await page.context().newCDPSession(page));
    sessions.set(page, cdp);
    await cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map((p, idx) => ({ x: p.x, y: p.y, id: p.id ?? idx })),
    });
  }

  test('long press lifts and moves, tap activates, swipe scrolls, second finger cancels', async ({
    page,
  }) => {
    test.skip(!browserIs('chromium'), 'Touch input is sent through the Chromium protocol');
    await openGallery(page, 'schedule');
    const cal = resSchedule(page);
    await cal.scrollIntoViewIfNeeded();

    // Tap activates without lifting.
    const demo = cal.getByRole('button', { name: /Демонстрація релізу/ });
    const dBox = (await demo.boundingBox())!;
    await touch(page, 'touchStart', [{ x: dBox.x + dBox.width / 2, y: dBox.y + 12 }]);
    await touch(page, 'touchEnd', []);
    await expect(resLast(page)).toHaveText('Відкрито: Демонстрація релізу');

    // Long press (400ms) lifts, second finger cancels and announces.
    await touch(page, 'touchStart', [{ x: dBox.x + dBox.width / 2, y: dBox.y + 12, id: 0 }]);
    await expect(cal).toHaveAttribute('data-state', 'dragging');
    await touch(page, 'touchStart', [
      { x: dBox.x + dBox.width / 2, y: dBox.y + 12, id: 0 },
      { x: dBox.x + dBox.width / 2 + 20, y: dBox.y + 30, id: 1 },
    ]);
    await expect(cal).toHaveAttribute('data-state', 'idle');
    await expect(cal.getByRole('status')).toContainText('Зміну скасовано: Демонстрація релізу');
    await touch(page, 'touchEnd', []);

    // Long press on tall block (>=44px) near bottom edge resizes it.
    const meeting = cal.getByRole('button', { name: /Переговори з клієнтом/ });
    const mBox = (await meeting.boundingBox())!;
    const grid = cal.locator('.vd-schedule__grid');
    const hour = (await grid.boundingBox())!.height / 24;
    const rx = mBox.x + mBox.width / 2;
    const ry = mBox.y + mBox.height - 6;
    await touch(page, 'touchStart', [{ x: rx, y: ry }]);
    await expect(cal).toHaveAttribute('data-state', 'dragging');
    for (let i = 1; i <= 6; i++) {
      await touch(page, 'touchMove', [{ x: rx, y: ry + (hour * i) / 6 }]);
    }
    await touch(page, 'touchEnd', []);
    await expect(resLast(page)).toHaveText(
      'resize: re2 → 2026-10-21T10:00 – 2026-10-21T13:00 [olena]',
    );

    // Short block (<44px) near bottom edge can only be moved, not resized.
    const shortBlock = cal.getByRole('button', { name: /Короткий синк/ });
    const sBox = (await shortBlock.boundingBox())!;
    expect(sBox.height).toBeLessThan(44);
    const sx = sBox.x + sBox.width / 2;
    const sy = sBox.y + sBox.height - 2;
    await touch(page, 'touchStart', [{ x: sx, y: sy }]);
    await expect(cal).toHaveAttribute('data-state', 'dragging');
    for (let i = 1; i <= 6; i++) {
      await touch(page, 'touchMove', [{ x: sx, y: sy - (hour * i) / 6 }]);
    }
    await touch(page, 'touchEnd', []);
    await expect(resLast(page)).toHaveText(
      'move: re1 → 2026-10-21T08:30 – 2026-10-21T09:00 [olena]',
    );

    // Long press on empty time starts drag-to-create selection.
    const roomB = cal.locator('.vd-schedule__column[data-resource="room-b"]');
    const rBox = (await roomB.boundingBox())!;
    const tx = rBox.x + rBox.width / 2;
    const ty = rBox.y + hour * 10 + 4;
    await touch(page, 'touchStart', [{ x: tx, y: ty }]);
    await expect(cal).toHaveAttribute('data-state', 'selecting');
    for (let i = 1; i <= 6; i++) {
      await touch(page, 'touchMove', [{ x: tx, y: ty + (hour * i) / 6 }]);
    }
    await touch(page, 'touchEnd', []);
    await expect(resLast(page)).toHaveText('slotSelect: 2026-10-21 10:00–11:00 [room-b]');
  });

  test('quick swipe scrolls the grid without lifting and month chip supports touch drag', async ({
    page,
  }) => {
    test.skip(!browserIs('chromium'), 'Touch input is sent through the Chromium protocol');
    await openGallery(page, 'schedule');
    const cal = resSchedule(page);
    await cal.scrollIntoViewIfNeeded();

    const scroller = cal.locator('.vd-schedule__timegrid');
    const before = await scroller.evaluate((el) => el.scrollTop);
    const demo = cal.getByRole('button', { name: /Демонстрація релізу/ });
    const dBox = (await demo.boundingBox())!;
    const x = dBox.x + dBox.width / 2;
    const y = dBox.y + 12;
    await touch(page, 'touchStart', [{ x, y }]);
    for (let i = 1; i <= 8; i++) {
      await touch(page, 'touchMove', [{ x, y: y - i * 18 }]);
    }
    await touch(page, 'touchEnd', []);
    await expect(cal).toHaveAttribute('data-state', 'idle');
    await expect.poll(() => scroller.evaluate((el) => el.scrollTop)).toBeGreaterThan(before);

    // Touch drag on a month chip moves it to another day.
    await view(page, 'Місяць', cal);
    const chip = cal.getByRole('button', { name: /Відрядження/ });
    const target = cal.locator('.vd-schedule__cell[data-date="2026-10-22"]');
    await expect(target).toBeVisible();
    const from = (await chip.boundingBox())!;
    const to = (await target.boundingBox())!;
    const cx = from.x + from.width / 2;
    const cy = from.y + from.height / 2;
    await touch(page, 'touchStart', [{ x: cx, y: cy }]);
    await expect(cal).toHaveAttribute('data-state', 'dragging');
    for (let i = 1; i <= 6; i++) {
      await touch(page, 'touchMove', [{ x: cx + ((to.x + to.width / 2 - cx) * i) / 6, y: cy }]);
    }
    await expect(target).toHaveAttribute('data-drop-target', '');
    await touch(page, 'touchEnd', []);
    await expect(resLast(page)).toHaveText('move: re6 → 2026-10-22 – 2026-10-22');
  });
});
