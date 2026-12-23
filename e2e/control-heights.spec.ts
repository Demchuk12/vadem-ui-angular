import { expect, test } from '@playwright/test';
import { openGallery } from './fixtures';

const HEIGHTS = { sm: 32, md: 40, lg: 48 };
const ALL = ['sm', 'md', 'lg'] as const;

/** Route, control root, measured boundary (the root itself when omitted), supported sizes. */
const CONTROLS: {
  route: string;
  root: string;
  box?: string;
  sizes?: readonly (typeof ALL)[number][];
}[] = [
  { route: 'button', root: '.vd-button' },
  { route: 'input', root: 'input.vd-input' },
  { route: 'search-input', root: '.vd-input-group' },
  { route: 'number-input', root: '.vd-input-group' },
  { route: 'amount-input', root: '.vd-amount-input', box: '.vd-amount-input__group' },
  { route: 'select', root: '.vd-select', box: '.vd-select__trigger' },
  { route: 'select', root: '.vd-combobox', box: '.vd-combobox__field' },
  {
    route: 'multi-select',
    root: '.vd-multi-select:not(:has(.vd-multi-select__chip))',
    box: '.vd-multi-select__field',
  },
  { route: 'segmented', root: '.vd-segmented', sizes: ['sm', 'md'] },
  { route: 'color-picker', root: '.vd-color-picker', box: '.vd-color-picker__trigger' },
  {
    route: 'tag-input',
    root: '.vd-tag-input:not(:has(.vd-tag-input__tag))',
    box: '.vd-tag-input__field',
  },
  { route: 'calendar', root: '.vd-date-picker', box: '.vd-date-picker__group' },
  { route: 'date-range-picker', root: '.vd-date-range-picker', box: '.vd-input' },
];

for (const { route, root, box, sizes = ALL } of CONTROLS) {
  test(`${root} on ${route}: one height per size`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openGallery(page, route);
    const control = page.locator(`.demo-main ${root}`).first();
    for (const size of sizes) {
      const height = await control.evaluate(
        (el, [size, box]) => {
          // Sizes are pure CSS on data-size: the root, its input and the tag input's add button.
          for (const part of [el, ...el.querySelectorAll('.vd-input, .vd-tag-input__add')])
            part.setAttribute('data-size', size);
          return (box ? el.querySelector(box)! : el).getBoundingClientRect().height;
        },
        [size, box ?? ''] as const,
      );
      expect(height, size).toBeCloseTo(HEIGHTS[size], 0);
    }
  });
}
