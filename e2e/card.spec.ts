import { expect, test } from '@playwright/test';
import { openGallery } from './fixtures';

test.describe('card', () => {
  test('stretched link: one tab stop to the title link, inner button reachable next', async ({
    page,
  }) => {
    await openGallery(page, 'card');
    const link = page.getByRole('link', { name: 'Платформа оплат' });
    await link.focus();
    await page.keyboard.press('Tab');
    await expect(
      page.getByRole('button', { name: 'Копіювати посилання на Платформа оплат' }),
    ).toBeFocused();
  });

  test('clicking the card body follows the stretched link', async ({ page }) => {
    await openGallery(page, 'card');
    const text = page.locator('.demo-cards .vd-card').first().getByText('Платежі, рахунки');
    await text.scrollIntoViewIfNeeded();
    const box = (await text.boundingBox())!;
    // The stretched link overlays the body text by design; click where the text is.
    await page.mouse.click(box.x + 10, box.y + box.height / 2);
    await expect(page).toHaveURL(/#interactive$/);
  });

  test('inner button stays above the stretched link', async ({ page }) => {
    await openGallery(page, 'card');
    const btn = page.getByRole('button', { name: 'Копіювати посилання на Аналітика' });
    // Playwright fails the click if another element (the link overlay) intercepts it.
    await btn.click({ trial: true });
  });

  test('hover strengthens the card without moving it under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGallery(page, 'card');
    const card = page.locator('.demo-cards .vd-card').nth(1);
    await card.scrollIntoViewIfNeeded();
    const before = await card.evaluate((el) => {
      const style = getComputedStyle(el);
      return { border: style.borderTopColor, shadow: style.boxShadow };
    });
    await card.hover({ position: { x: 40, y: 30 } });
    await expect(card).not.toHaveCSS('border-top-color', before.border);
    await expect(card).not.toHaveCSS('box-shadow', before.shadow);
    await expect(card).toHaveCSS('translate', 'none');
  });

  test('a long status wraps within the available width in RTL', async ({ page }) => {
    await openGallery(page, 'card', 'light', 'rtl');
    const status = page.locator('.vd-badge[data-dot]').first();
    const dimensions = await status.evaluate((el) => {
      (el as HTMLElement).style.maxInlineSize = '110px';
      el.textContent = 'Очікує підтвердження електронної адреси';
      return {
        overflow: el.scrollWidth - el.clientWidth,
        lines: el.clientHeight / parseFloat(getComputedStyle(el).lineHeight),
      };
    });
    expect(dimensions.overflow).toBeLessThanOrEqual(0);
    expect(dimensions.lines).toBeGreaterThan(2);
  });

  test('loading card is busy and its skeletons are hidden from AT', async ({ page }) => {
    await openGallery(page, 'card');
    const busy = page.locator('[aria-busy=true]');
    await expect(busy).toHaveCount(1);
    await expect(busy.locator('.vd-skeleton').first()).toHaveAttribute('aria-hidden', 'true');
    await page.getByRole('button', { name: 'Показати дані' }).click();
    await expect(page.getByText('1 284')).toBeVisible();
  });
});
