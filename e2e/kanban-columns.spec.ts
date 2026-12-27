import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { browserIs, openGallery } from './fixtures';

const board = (page: Page) => page.locator('vd-kanban[label="Редакційний план"]');
const column = (page: Page, id: string) => board(page).locator(`[data-column-id="${id}"]`);
const draftMenu = (page: Page) =>
  board(page).getByRole('button', { name: 'Перемістити колонку «Чернетки»', exact: true });
const titles = (page: Page) => board(page).locator('.vd-kanban__columns .vd-kanban__title bdi');
const news = (page: Page) =>
  board(page).getByRole('button', { name: 'Перемістити Новини міста', exact: true });
const initial = ['Чернетки', 'На перевірці', 'До друку', 'Архів'];
const moved = ['На перевірці', 'Чернетки', 'До друку', 'Архів'];

async function drag(page: Page, source: Locator, target: Locator) {
  await board(page).scrollIntoViewIfNeeded();
  const from = (await source.boundingBox())!;
  const to = (await target.boundingBox())!;
  await page.mouse.move(from.x + 5, from.y + 5);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + 5, { steps: 8 });
}

for (const dir of ['ltr', 'rtl']) {
  test(`column keyboard moves in logical order at 320px (${dir})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'kanban', 'dark', dir);
    const trigger = draftMenu(page);
    await trigger.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Ближче до початку' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await expect(page.getByRole('menuitem', { name: 'Ближче до кінця' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(titles(page)).toHaveText(moved);
    await expect(trigger).toBeFocused();
    await expect(trigger).toBeInViewport();
    await expect(board(page).getByRole('status')).toHaveText(
      '«Чернетки»: Ближче до кінця. Позиція 2 з 4.',
    );
    await trigger.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(titles(page)).toHaveText(initial);
    await expect(trigger).toBeFocused();
    await expect(board(page).getByRole('status')).toContainText('Ближче до початку');
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(320);
  });

  test(`column lift, cancel, drop and focus (${dir})`, async ({ page }) => {
    await openGallery(page, 'kanban', 'dark', dir);
    const source = column(page, 'draft').locator('.vd-kanban__title');
    const target = column(page, 'review').locator('.vd-kanban__title');
    await drag(page, source, target);
    await expect(board(page).locator('.vd-kanban__ghost')).toHaveAttribute('aria-hidden', 'true');
    await expect(column(page, 'review')).toHaveAttribute('data-drop', 'after');
    await page.keyboard.press('Escape');
    await page.mouse.up();
    await expect(titles(page)).toHaveText(initial);
    await expect(board(page).getByRole('status')).toContainText('Переміщення скасовано: Чернетки');
    await drag(page, source, target);
    await page.mouse.up();
    await expect(titles(page)).toHaveText(moved);
    await expect(draftMenu(page)).toBeFocused();
    await expect(board(page).getByRole('status')).toContainText('Ближче до кінця');
    await expect(board(page).locator('.vd-kanban__ghost')).toHaveCount(0);
  });
}

test('limits and locks explain disabled destinations, allow internal moves and advisory overflow', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openGallery(page, 'kanban');
  const review = column(page, 'review');
  await expect(review).toHaveAccessibleName(/На перевірці.*2 картки з 2/);
  await expect(review.locator('.vd-kanban__count')).toHaveText('2 / 2');
  await expect(review).toHaveAttribute('data-limit', 'reached');
  await expect(column(page, 'ready')).toHaveAttribute('data-limit', 'exceeded');
  await expect(column(page, 'archive')).toHaveAccessibleName(/Архів.*Заблоковано/);
  await expect(column(page, 'archive').getByRole('button')).toBeDisabled();
  await expect(board(page).getByRole('img', { name: 'Заблоковано' })).toHaveCount(2);
  await news(page).press('Enter');
  for (const name of [
    'На перевірці, Ліміт вичерпано',
    'До друку, Ліміт вичерпано',
    'Архів, Заблоковано',
  ]) {
    await expect(page.getByRole('menuitem', { name, exact: true })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  }
  await page.keyboard.press('Enter');
  await expect(column(page, 'draft').locator('[data-card-id]').first()).toHaveAttribute(
    'data-card-id',
    'news',
  );
  await expect(news(page)).toBeFocused();
  await review.getByRole('button', { name: 'Перемістити Репортаж' }).press('Enter');
  await page.keyboard.press('Enter');
  await expect(review.locator('[data-card-id]').last()).toHaveAttribute('data-card-id', 'report');
  await page.getByRole('switch', { name: 'Не додавати картки понад ліміт', exact: true }).uncheck();
  await news(page).click();
  await page.getByRole('menuitem', { name: 'На перевірці', exact: true }).click();
  await expect(review).toHaveAttribute('data-limit', 'exceeded');
  await expect(news(page)).toBeFocused();
  await expect(board(page).getByRole('status')).toContainText('Позиція 3 з 3');
});

test('locked cards and header links stay interactive, enforced drops have no marker', async ({
  page,
}) => {
  await openGallery(page, 'kanban');
  const draft = column(page, 'draft');
  const target = column(page, 'review').locator('[data-card-id="report"]');
  for (const source of [
    draft.locator('[data-card-id="guide"]'),
    draft.getByRole('link', { name: 'До початку плану' }),
  ]) {
    await drag(page, source, target);
    await expect(board(page)).toHaveAttribute('data-state', 'idle');
    await page.mouse.up();
  }
  await draft.getByRole('link', { name: 'Стиль редакції' }).click();
  await expect(page).toHaveURL(/#editorial$/);
  // The link starts the demo's page transition, which covers the board; hover waits it out.
  await draft.locator('[data-card-id="news"]').hover();
  await drag(page, draft.locator('[data-card-id="news"]'), target);
  await expect(board(page)).toHaveAttribute('data-state', 'dragging');
  await expect(board(page).locator('[data-drop],[data-drop-target]')).toHaveCount(0);
  await page.mouse.up();
  await expect(draft.locator('[data-card-id="news"]')).toHaveCount(1);
  await expect(board(page).getByRole('status')).toContainText('Переміщення скасовано');
});

for (const theme of ['light', 'dark'] as const) {
  test(`column menu accessibility in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'kanban', theme);
    await draftMenu(page).click();
    await expect(board(page).getByRole('menu')).toBeVisible();
    const results = await new AxeBuilder({ page })
      .include('vd-kanban[label="Редакційний план"]')
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

test.describe('column touch', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 800 } });
  test('hold and scroll at the edge before dropping', async ({ page }) => {
    test.skip(!browserIs('chromium'), 'Uses Chromium touch input');
    await openGallery(page, 'kanban');
    const source = column(page, 'draft').locator('.vd-kanban__title');
    await source.scrollIntoViewIfNeeded();
    const scroller = board(page).locator('.vd-kanban__columns');
    const rect = (await scroller.boundingBox())!;
    const from = (await source.boundingBox())!;
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: from.x + 5, y: from.y + 5 }],
    });
    await expect(board(page)).toHaveAttribute('data-state', 'dragging');
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: rect.x + rect.width - 5, y: from.y + 5 }],
    });
    await expect.poll(() => scroller.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(board(page)).toHaveAttribute('data-state', 'idle');
  });
});

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`column settling with ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await openGallery(page, 'kanban');
    await board(page).evaluate((el) => {
      el.querySelectorAll<HTMLElement>('[data-column-id]').forEach((column) => {
        const animate = column.animate.bind(column);
        column.animate = (frames, options) => {
          column.dataset['animated'] = 'true';
          return animate(frames, options);
        };
      });
    });
    await draftMenu(page).press('Enter');
    await page.keyboard.press('Enter');
    await expect(titles(page)).toHaveText(moved);
    await expect(board(page).locator('[data-animated]')).toHaveCount(
      reducedMotion === 'reduce' ? 0 : 2,
    );
    await expect(column(page, 'draft')).toHaveCSS('translate', 'none');
  });
}

test('forced colors preserve both capacity indicators and the lock', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await openGallery(page, 'kanban');
  const count = (id: string) => column(page, id).locator('.vd-kanban__count');
  await expect(count('review')).toHaveText('2 / 2');
  await expect(count('review')).toHaveCSS('font-weight', '700');
  await expect(count('ready')).toHaveText('1 / 0');
  await expect(count('ready')).toHaveCSS('font-weight', '700');
  await expect(column(page, 'archive').getByRole('img', { name: 'Заблоковано' })).toBeVisible();
});
