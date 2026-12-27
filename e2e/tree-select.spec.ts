import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { openGallery, type Theme } from './fixtures';

async function gallery(page: Page, theme: Theme = 'dark') {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openGallery(page, 'tree-select', theme);
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const node = (name: string) => page.getByRole('treeitem', { name, exact: true });
  return { button, node, single: button('Зберегти в'), multi: button('Розділи для експорту') };
}

test('opens on a mounted descendant, selects and dismisses', async ({ page }) => {
  const { single, node } = await gallery(page);
  await expect(single).toHaveAttribute('aria-haspopup', 'tree');
  await single.press('ArrowDown');
  await expect(node('Чернетки')).toBeFocused();
  await node('Чернетки').press('ArrowDown');
  await node('Піктограми').press('Enter');
  await expect(single).toBeFocused();
  await expect(single).toContainText('Піктограми');
  await expect(single).toHaveAttribute('aria-expanded', 'false');
  await single.click();
  await expect(node('Піктограми')).toBeFocused();
  await node('Піктограми').press('Escape');
  await expect(single).toBeFocused();
  await single.click();
  await node('Документи').click();
  await expect(single).toBeFocused();
  await expect(single).toContainText('Документи');
  await single.click();
  await expect(node('Дизайн')).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('heading', { name: 'Папки проєкту', exact: true }).click();
  await expect(single).toHaveAttribute('aria-expanded', 'false');
});

test('clear, required, touched and disabled', async ({ page }) => {
  const { single, button } = await gallery(page);
  await single.locator('..').getByRole('button', { name: 'Очистити вибір', exact: true }).click();
  await expect(single).toBeFocused();
  await expect(single).toContainText('Оберіть папку');
  await expect(single).not.toHaveAttribute('aria-invalid');
  await single.press('Tab');
  await expect(single).toHaveAttribute('aria-invalid', 'true');
  await expect(single).toHaveAccessibleDescription(/Укажіть папку/);
  await button('Перемкнути доступність').click();
  await expect(single).toBeDisabled();
  await expect(button('Віддалена папка')).toContainText('Матеріали партнерів');
});

test('mixed selection stays open and fits 320px, RTL mirrors navigation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  const { button, node, multi } = await gallery(page);
  await multi.click();
  const group = node('Посібник');
  await expect(group).toHaveAttribute('aria-checked', 'mixed');
  await group.locator(':scope > .vd-tree-item__row').click();
  await expect(group).toHaveAttribute('aria-checked', 'true');
  await expect(multi).toHaveAttribute('aria-expanded', 'true');
  await expect(multi).toContainText('Вибрано 3 елементи');
  await expect
    .poll(() =>
      group.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth && el.scrollWidth <= el.clientWidth + 1;
      }),
    )
    .toBe(true);
  await node('Приклади').press('Space');
  await expect(group).toHaveAttribute('aria-checked', 'mixed');
  await node('Приклади').press('Escape');
  await expect(multi).toBeFocused();
  await button('المجلد').click();
  const root = node('المشروع');
  await expect(root).toBeFocused();
  await root.press('ArrowLeft');
  await root.press('ArrowLeft');
  await expect(node('الملفات')).toBeFocused();
});

for (const theme of ['dark', 'light'] as const) {
  test('open tree select axe ' + theme, async ({ page }) => {
    const { multi, node } = await gallery(page, theme);
    await multi.click();
    await expect(node('Вступ')).toBeFocused();
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
    ).toEqual([]);
  });
}
