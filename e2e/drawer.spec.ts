import { expect, test } from '@playwright/test';
import { openGallery } from './fixtures';

test.describe('drawer (dialog placement)', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const dir of ['ltr', 'rtl'] as const) {
    test(`placement="end" sticks to the inline end, full height (${dir})`, async ({ page }) => {
      await openGallery(page, 'dialog', 'dark', dir);
      const trigger = page.getByRole('button', { name: 'Деталі розгортання' });
      await trigger.click();
      const drawer = page.getByRole('dialog', { name: /dpl_8f2a/ });
      await expect(drawer).toBeVisible();
      // Settled at its edge (transition off under reduced motion is not guaranteed, so poll).
      const viewport = page.viewportSize()!;
      await expect
        .poll(async () => {
          const box = (await drawer.boundingBox())!;
          return dir === 'ltr' ? Math.round(box.x + box.width) : Math.round(box.x);
        })
        .toBe(dir === 'ltr' ? viewport.width : 0);
      const box = (await drawer.boundingBox())!;
      expect(Math.round(box.height)).toBe(viewport.height);

      await page.keyboard.press('Escape');
      await expect(drawer).toBeHidden();
      await expect(trigger).toBeFocused();
    });
  }

  test('a form with method="dialog" closes it with the submit value', async ({ page }) => {
    await openGallery(page, 'dialog');
    await page.getByRole('button', { name: 'Фільтри (start)' }).click();
    await page.getByRole('button', { name: 'Застосувати' }).click();
    await expect(page.getByText('Фільтри: applied')).toBeVisible();
  });

  test('dashboard row menu opens the details drawer', async ({ page }) => {
    await openGallery(page, 'screens/dashboard');
    await page.getByRole('button', { name: 'Дії: Платформа оплат, main' }).click();
    await page.getByRole('menuitem', { name: 'Деталі й логи' }).click();
    const drawer = page.getByRole('dialog', { name: 'Платформа оплат' });
    await expect(drawer).toBeVisible();
    await drawer.getByRole('button', { name: 'Розгорнути повторно' }).click();
    await expect(drawer).toBeHidden();
    await expect(page.getByText('Розгортання запущено')).toBeVisible();
  });
});

test('a long sheet title keeps its close action beside the first line in RTL', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openGallery(page, 'dialog', 'light', 'rtl');
  await page.getByRole('button', { name: 'Деталі розгортання' }).click();
  const header = page.locator('dialog[open] .vd-dialog__header');
  const geometry = await header.evaluate((el) => {
    const title = el.querySelector('h2')!;
    title.textContent = 'Розгортання платформи оплат для міжнародної команди';
    const close = el.querySelector('button')!.getBoundingClientRect();
    const firstLine =
      title.getBoundingClientRect().top + parseFloat(getComputedStyle(title).lineHeight) / 2;
    return {
      offset: close.top + close.height / 2 - firstLine,
      width: close.width,
      overflow: el.scrollWidth - el.clientWidth,
    };
  });
  expect(Math.abs(geometry.offset)).toBeLessThan(1);
  expect(geometry.width).toBeGreaterThanOrEqual(40);
  expect(geometry.overflow).toBe(0);
});
