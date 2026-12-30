import { expect, type Locator, Page, test } from '@playwright/test';
import routes from '../tools/gallery-routes.json' with { type: 'json' };

export type Theme = 'dark' | 'light';

export const GALLERY_ROUTES: string[] = routes;

/** Opens a gallery route with demo preferences preset (theme, direction). */
export async function openGallery(page: Page, route: string, theme: Theme = 'dark', dir = 'ltr') {
  await page.addInitScript(
    ([t, d]) =>
      localStorage.setItem(
        'vadem-demo-prefs',
        JSON.stringify({ theme: t, hue: 151, density: 'default', dir: d }),
      ),
    [theme, dir],
  );
  await page.goto(`/${route}`, { waitUntil: 'networkidle' });
  // Pages load lazily: the network can go quiet before the first render on a busy machine.
  await page.locator('main h1').first().waitFor();
  // A click is lost when the page still scrolls smoothly between pointer down and up.
  await page.evaluate(() => (document.documentElement.style.scrollBehavior = 'auto'));
}

export const browserIs = (name: 'chromium' | 'firefox' | 'webkit') =>
  test.info().project.name === name;

/** Leaves a control. Firefox under Playwright never tabs from the last control to the browser UI. */
export const leaveKey = () => (browserIs('firefox') ? 'Shift+Tab' : 'Tab');

export async function expectActiveOption(control: Locator, text: string) {
  await expect
    .poll(() =>
      control.evaluate((el) => {
        const row = document.getElementById(el.getAttribute('aria-activedescendant') ?? '');
        const list = row?.closest('[role=listbox]');
        if (!row || !list || list.id !== el.getAttribute('aria-controls')) return null;
        const rect = row.getBoundingClientRect();
        const bounds = list.getBoundingClientRect();
        return rect.top >= bounds.top && rect.bottom <= bounds.bottom
          ? row.textContent?.trim()
          : null;
      }),
    )
    .toBe(text);
  await expect(control).toBeFocused();
}

export async function checkWheelScroll(page: Page, control: Locator, list: Locator) {
  const width = await list.evaluate((el) => el.clientWidth);
  const activeRows = async () =>
    list.locator(`[id="${await control.getAttribute('aria-activedescendant')}"]`).count();
  // Firefox limits one wheel event to a page, so the wheel starts and a scrollbar jump finishes.
  await list.hover();
  await page.mouse.wheel(0, 2000);
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(200);
  await expect.poll(activeRows).toBe(1);
  await page.mouse.move(0, 0);
  await list.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await expect(list.locator('[aria-posinset="10000"]')).toBeInViewport();
  expect(await list.evaluate((el) => el.clientWidth)).toBe(width);
  expect(await list.locator('[role=option]').count()).toBeLessThan(60);
  await expect.poll(activeRows).toBe(1);
}
