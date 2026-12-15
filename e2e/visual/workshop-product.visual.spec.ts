import { expect, test } from '@playwright/test';
import { openGallery, type Theme } from '../fixtures';

const scenarios = [
  {
    id: 'access',
    label: 'Доступ і налаштування',
    route: 'form-error-summary',
    title: 'Заявка на доступ',
  },
  { id: 'files', label: 'Файли та вкладення', route: 'upload-list', title: 'Вкладення проєкту' },
  { id: 'planning', label: 'Планування роботи', route: 'schedule', title: 'Календар команди' },
  { id: 'actions', label: 'Дії та зворотний зв’язок', route: 'toolbar', title: 'Дії з документом' },
  {
    id: 'navigation',
    label: 'Навігація робочим простором',
    route: 'navigation-list',
    title: 'Робочі розділи',
  },
  { id: 'reports', label: 'Звіти й стан роботи', route: 'table', title: 'Реєстр рахунків' },
  { id: 'game', label: 'Ігрова сесія', route: 'board', title: 'Табло раунду' },
  {
    id: 'foundations',
    label: 'Оформлення продукту',
    route: 'typography',
    title: 'Сторінка релізу',
  },
] as const;

const mobileRtl = { id: 'mobile-rtl', width: 390, height: 900, dir: 'rtl' } as const;

const layouts = [
  { id: 'desktop', width: 1440, height: 980, dir: 'ltr' },
  { id: 'mobile', width: 390, height: 900, dir: 'ltr' },
  mobileRtl,
] as const;

for (const theme of ['dark', 'light'] satisfies Theme[]) {
  for (const layout of layouts) {
    for (const scenario of scenarios) {
      test(`workshop product ${scenario.id} (${layout.id}, ${theme})`, async ({ page }) => {
        await page.setViewportSize({ width: layout.width, height: layout.height });
        await page.clock.setFixedTime(new Date('2026-10-02T09:00:00Z'));
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await openGallery(page, 'workshop', theme, layout.dir);
        await expect(page.locator('html')).toHaveAttribute('dir', layout.dir);
        await page.getByRole('button', { name: 'У продукті', exact: true }).click();
        await page.getByRole('combobox', { name: 'Сценарій', exact: true }).click();
        await page.getByRole('option', { name: scenario.label, exact: true }).click();
        await expect(page).toHaveURL(new RegExp(`/workshop/${scenario.route}$`));

        const canvas = page.locator('.workshop-example-product');
        await expect(
          canvas
            .locator('.workshop-story')
            .getByRole('heading', { name: scenario.title, exact: true }),
        ).toBeVisible();
        await expect(canvas.locator('.demo-section:visible')).toHaveCount(1);
        await expect(page.getByRole('listbox')).toBeHidden();

        const properties = page.getByRole('complementary', { name: 'Властивості прикладу' });
        if (layout.id !== 'desktop') {
          await expect(
            page.getByRole('button', { name: 'Властивості', exact: true }),
          ).toHaveAttribute('aria-expanded', 'false');
          await expect(properties).toBeHidden();
        } else {
          await expect(properties).toBeVisible();
        }

        await page.evaluate(() => document.fonts.ready);
        await expect(page).toHaveScreenshot(
          `workshop-product-${scenario.id}-${layout.id}-${theme}.png`,
          { fullPage: true },
        );
      });
    }
  }
  test(`workshop day view (mobile RTL, ${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: mobileRtl.width, height: mobileRtl.height });
    await page.clock.setFixedTime(new Date('2026-10-02T09:00:00Z'));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'workshop/schedule', theme, mobileRtl.dir);
    await page.getByRole('button', { name: 'У продукті', exact: true }).click();

    const calendar = page.locator('.workshop-example-product vd-schedule:visible');
    await calendar.getByRole('button', { name: 'День', exact: true }).click();
    await expect(calendar).toHaveAttribute('data-view', 'day');
    const call = calendar.getByRole('button', { name: /^Дзвінок: Нова Логістика,/ });
    await expect(call.locator('.vd-schedule__time')).toBeVisible();
    expect((await call.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await page.evaluate(() => document.fonts.ready);
    await calendar.evaluate((element) => element.scrollIntoView({ block: 'start' }));

    await expect(page).toHaveScreenshot(`workshop-day-mobile-rtl-${theme}.png`);
  });

  test(`workshop week view (mobile RTL, ${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: mobileRtl.width, height: mobileRtl.height });
    await page.clock.setFixedTime(new Date('2026-10-02T09:00:00Z'));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'workshop/schedule', theme, mobileRtl.dir);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await page.getByRole('button', { name: 'У продукті', exact: true }).click();

    const calendar = page.locator('.workshop-example-product vd-schedule:visible');
    await calendar.getByRole('button', { name: 'Тиждень', exact: true }).click();
    const week = calendar.locator('.vd-schedule__timegrid[data-view="week"]');
    await expect(week).toHaveAttribute('tabindex', '0');
    const day = week.locator('.vd-schedule__column[data-date="2026-10-21"]');
    expect((await day.boundingBox())?.width).toBeGreaterThanOrEqual(120);
    await page.evaluate(() => document.fonts.ready);
    await calendar.evaluate((element) => element.scrollIntoView({ block: 'start' }));
    await expect(page).toHaveScreenshot(`workshop-week-mobile-rtl-${theme}.png`);

    await week.focus();
    const before = await week.evaluate((element) => element.scrollLeft);
    await week.press('ArrowLeft');
    await expect.poll(() => week.evaluate((element) => element.scrollLeft)).toBeLessThan(before);
  });

  test(`workshop month view (mobile RTL, ${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: mobileRtl.width, height: mobileRtl.height });
    await page.clock.setFixedTime(new Date('2026-10-02T09:00:00Z'));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'workshop/schedule', theme, mobileRtl.dir);
    await expect(page.locator('html')).toHaveAttribute('dir', mobileRtl.dir);
    await page.getByRole('button', { name: 'У продукті', exact: true }).click();

    const calendar = page.locator('.workshop-example-product vd-schedule:visible');
    await calendar.getByRole('button', { name: 'Місяць', exact: true }).click();
    const today = calendar.locator('.vd-schedule__day[aria-current="date"]');
    await expect(today.locator('.vd-schedule__day-count')).toHaveText('7');
    await expect(today).toHaveAccessibleName(/7 подій$/);
    expect((await today.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await page.evaluate(() => document.fonts.ready);
    await calendar.evaluate((element) => element.scrollIntoView({ block: 'start' }));
    await expect(page).toHaveScreenshot(`workshop-month-mobile-rtl-${theme}.png`);

    await today.focus();
    await today.press('ArrowLeft');
    const nextDay = calendar.locator('[data-date="2026-10-22"] .vd-schedule__day');
    await expect(nextDay).toBeFocused();
    await nextDay.press('Enter');
    await expect(calendar).toHaveAttribute('data-view', 'day');
    const dayTitle = calendar.locator('.vd-schedule__title');
    await expect(dayTitle).toBeFocused();
    await expect(dayTitle).toContainText('22');
    await calendar
      .getByRole('button', { name: /^Підготовка комерційної пропозиції/ })
      .press('Enter');
    await expect(
      page.getByRole('dialog', { name: /^Підготовка комерційної пропозиції/ }),
    ).toBeVisible();
  });

  test(`workshop event details (mobile RTL, ${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: mobileRtl.width, height: mobileRtl.height });
    await page.clock.setFixedTime(new Date('2026-10-02T09:00:00Z'));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'workshop/schedule', theme, mobileRtl.dir);
    await expect(page.locator('html')).toHaveAttribute('dir', mobileRtl.dir);
    await page.getByRole('button', { name: 'У продукті', exact: true }).click();

    const calendar = page.locator('.workshop-example-product vd-schedule:visible');
    await expect(calendar).toHaveAttribute('data-view', 'agenda');
    const event = calendar.getByRole('button', { name: /Дзвінок: Нова Логістика/ });
    await event.press('Enter');

    const details = page.getByRole('dialog', { name: 'Дзвінок: Нова Логістика', exact: true });
    await expect(details).toBeVisible();
    await expect(details).toContainText('09:30');
    await expect(details).toContainText('10:00');
    await page.evaluate(() => document.fonts.ready);
    // A viewport capture preserves the position of the mobile dialog and its backdrop.
    await expect(page).toHaveScreenshot(`workshop-event-details-mobile-rtl-${theme}.png`);

    await details.getByRole('button', { name: 'Редагувати', exact: true }).click();
    const edit = page.getByRole('dialog', { name: 'Редагувати подію', exact: true });
    await expect(edit).toBeVisible();
    await expect(edit.getByRole('textbox', { name: 'Назва', exact: true })).toBeFocused();
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`workshop-event-edit-mobile-rtl-${theme}.png`);

    await page.keyboard.press('Escape');
    await expect(edit).toBeHidden();
    await expect(event).toBeFocused();
  });
}
