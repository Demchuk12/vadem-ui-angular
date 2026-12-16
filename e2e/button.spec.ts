import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openGallery } from './fixtures';

test.describe('button', () => {
  test('keyboard: loading keeps focus and blocks activation', async ({ page }) => {
    await openGallery(page, 'button');
    const save = page.getByRole('button', { name: 'Зберегти зміни' }).first();
    await save.focus();
    await page.keyboard.press('Enter');
    await expect(save).toHaveAttribute('aria-busy', 'true');
    await expect(save).toBeFocused();

    const width = (await save.boundingBox())!.width;
    await page.keyboard.press('Enter'); // ignored while busy
    await expect(page.getByText('Зберігаємо…')).toBeVisible();
    await expect(save).not.toHaveAttribute('aria-busy');
    expect((await save.boundingBox())!.width).toBeCloseTo(width, 0);
    await expect(page.getByText('Зміни збережено')).toBeVisible();
  });

  test('keyboard: disabled link is skipped in tab order', async ({ page }) => {
    await openGallery(page, 'button');
    const link = page.getByRole('link', { name: 'Посилання-кнопка' });
    await link.focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Детальніше' })).toBeFocused();
  });

  test('focus ring is visible with keyboard', async ({ page }) => {
    await openGallery(page, 'button');
    const btn = page.locator('.demo-matrix .vd-button').first();
    await btn.focus();
    const outline = await btn.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).toBe('solid');
  });

  test('pressed toggle reflects aria-pressed and changes styling', async ({ page }) => {
    await openGallery(page, 'button');
    const pin = page.getByRole('button', { name: 'Закріплено' });
    await expect(pin).toHaveAttribute('aria-pressed', 'true');
    const pressedBg = await pin.evaluate((el) => getComputedStyle(el).backgroundColor);
    await pin.click();
    await expect(pin).toHaveAttribute('aria-pressed', 'false');
    const unpressedBg = await pin.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(unpressedBg).not.toBe(pressedBg);
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`a hovered pressed toggle keeps label contrast on the page background (${theme})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openGallery(page, 'button', theme);
      const pin = page.getByRole('button', { name: 'Закріплено' });
      // The page background is the darkest place for the translucent fill.
      await pin.evaluate((el) => {
        el.parentElement!.style.background = 'var(--vd-color-bg)';
      });
      await pin.hover();
      const { violations } = await new AxeBuilder({ page })
        .include('.vd-button[aria-pressed="true"]')
        .withRules('color-contrast')
        .analyze();
      expect(violations.flatMap((v) => v.nodes.map((n) => n.failureSummary))).toEqual([]);
    });
  }

  test('forced colors keeps a visible boundary', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await openGallery(page, 'button');
    const primary = page.locator('.vd-button[data-variant=primary]').first();
    const border = await primary.evaluate((el) => getComputedStyle(el).borderTopStyle);
    expect(border).toBe('solid');
  });
});

test.describe('Touch area of icon-only buttons', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  for (const dir of ['ltr', 'rtl']) {
    test(`grows to 44px, never over a neighbouring control (${dir})`, async ({ page }) => {
      await openGallery(page, 'schedule', 'dark', dir);
      test.skip(
        !(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)),
        'the browser does not emulate a coarse pointer',
      );
      const buttons = page.locator('.vd-schedule__nav').first().getByRole('button');
      await buttons.first().scrollIntoViewIfNeeded();
      const result = await buttons.evaluateAll((all) => ({
        edgesKept: all.every((el) => {
          const { left, right, top, height } = el.getBoundingClientRect();
          return [left + 1, right - 1].every((x) =>
            el.contains(document.elementFromPoint(x, top + height / 2)),
          );
        }),
        heights: all
          .filter((el) => el.hasAttribute('data-icon-only'))
          .map((el) => parseFloat(getComputedStyle(el, '::after').height)),
      }));
      expect(result.edgesKept).toBe(true);
      expect(result.heights.length).toBeGreaterThan(0);
      for (const height of result.heights) expect(height).toBeGreaterThanOrEqual(44);
    });
  }
});
