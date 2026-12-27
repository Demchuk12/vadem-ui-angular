import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';
import { openGallery } from './fixtures';

test.use({ reducedMotion: 'reduce' });

async function expectWidth(header: Locator, width: number) {
  await expect
    .poll(() => header.evaluate((el, w) => Math.abs(el.getBoundingClientRect().width - w), width))
    .toBeLessThanOrEqual(1);
  await expect(header.getByRole('separator')).toHaveAttribute('aria-valuenow', String(width));
}

test('drag and keyboard resize leave sorting untouched', async ({ page }) => {
  await openGallery(page, 'table-columns');
  const header = page.locator('.orders thead th').nth(2);
  const handle = header.getByRole('separator', {
    name: 'Змінити ширину стовпця Місто',
    exact: true,
  });
  await expectWidth(header, 184);
  await handle.scrollIntoViewIfNeeded();
  const box = (await handle.boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 40, y, { steps: 5 });
  await page.mouse.up();
  await expectWidth(header, 224);
  await handle.press('ArrowRight');
  await expectWidth(header, 232);
  await handle.press('Home');
  await expectWidth(header, 64);
  await handle.press('Enter');
  await expectWidth(header, 184);
  await handle.press('ArrowLeft');
  await handle.dblclick();
  await expectWidth(header, 184);
  await expect(header).toHaveAttribute('aria-sort', 'ascending');
  await expect(page.locator('.orders [data-sorted]')).toHaveCount(2);
});

for (const dir of ['ltr', 'rtl']) {
  test('keeps pins above scrolling cells in ' + dir, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 850 });
    await openGallery(page, 'table-columns', 'dark', dir);
    const region = page.locator('.orders');
    const number = region.locator('thead th').nth(1);
    await number.getByRole('separator').press(dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
    await expectWidth(number, 136);
    await region.evaluate((el, rtl) => {
      el.scrollLeft = rtl ? -160 : 160;
      el.scrollTop = 1500;
    }, dir === 'rtl');
    await expect
      .poll(() =>
        region.evaluate((el) => {
          if (Math.abs(el.scrollLeft) < 1 || el.scrollTop < 1000) return false;
          const r = el.getBoundingClientRect();
          const left = r.left + el.clientLeft,
            right = left + el.clientWidth;
          const rtl = getComputedStyle(el).direction === 'rtl';
          const head = el.querySelector('thead tr')!;
          const row = Array.from(el.querySelectorAll('tbody tr[data-vd-virtual-row]')).find(
            (tr) => tr.getBoundingClientRect().top > r.top + 80,
          );
          if (!row) return false;
          return [head, row].every((tr) => {
            const pins = Array.from(tr.querySelectorAll('[data-pin]'));
            if (pins.length !== 3) return false;
            const [first, second, last] = pins.map((cell) => cell.getBoundingClientRect());
            const close = (a: number, b: number) => Math.abs(a - b) <= 1;
            return (
              (rtl
                ? close(first.right, right) &&
                  close(first.left, second.right) &&
                  close(last.left, left)
                : close(first.left, left) &&
                  close(first.right, second.left) &&
                  close(last.right, right)) &&
              pins.every((cell) => {
                const box = cell.getBoundingClientRect();
                return [box.left + 3, box.right - 3].every(
                  (x) =>
                    document.elementFromPoint(x, box.top + box.height / 2)?.closest('th,td') ===
                    cell,
                );
              })
            );
          });
        }),
      )
      .toBe(true);
  });
}

test('reorders and hides columns with the chooser', async ({ page }) => {
  await openGallery(page, 'table-columns');
  await page.getByRole('button', { name: 'Колонки', exact: true }).click();
  const chooser = page.getByRole('dialog', { name: 'Налаштування колонок' });
  await chooser.getByRole('button', { name: 'Нижче: Місто', exact: true }).click();
  const header = page.locator('.orders thead th').nth(2);
  await expect(header.getByRole('button')).toHaveAccessibleName('Замовник');
  await expect(header).toHaveAttribute('aria-colindex', '3');
  await chooser.getByRole('checkbox', { name: 'Замовник', exact: true }).uncheck();
  await expect(header.getByRole('button')).toHaveAccessibleName('Місто');
  await expect(header).toHaveAttribute('aria-colindex', '4');
});

test('cycles secondary sorts with Shift and exposes only the primary aria-sort', async ({
  page,
}) => {
  await openGallery(page, 'table-columns');
  const region = page.locator('.orders');
  const primary = region.getByRole('button', { name: 'Номер', exact: true });
  const second = region.getByRole('button', { name: /Місто/ });
  await primary.click();
  await second.click({ modifiers: ['Shift'] });
  await expect(second).toHaveAccessibleName(/Сортування 2 із 2, за зростанням/);
  await second.press('Shift+Enter');
  await expect(second).toHaveAccessibleName(/за спаданням/);
  await expect(region.locator('[aria-sort]')).toHaveCount(1);
  await second.press('Shift+Space');
  await expect(second).toHaveAccessibleName('Місто');
  await expect(region.locator('[aria-sort]')).toContainText('Номер');
});

test('opens and closes delivery details from the keyboard', async ({ page }) => {
  await openGallery(page, 'table-columns');
  const toggle = page.getByRole('button', { name: 'Деталі: Самовивіз', exact: true });
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveAttribute('aria-controls', 'pickup');
  await expect(page.locator('#pickup')).toBeVisible();
  await toggle.press('Space');
  await expect(page.locator('#pickup')).toHaveCount(0);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
});

for (const theme of ['dark', 'light'] as const) {
  test('320px RTL with details and axe in ' + theme, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    await openGallery(page, 'table-columns', theme, 'rtl');
    await expect(page.locator('.orders table')).toHaveAttribute('data-widths', '');
    await expect(page.locator('.orders [data-pin]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Деталі: Самовивіз', exact: true }).press('Space');
    await expect(page.locator('#pickup')).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(320);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  });
}
