// Render the built library in Node: every example must render without errors.
// Usage: npm run build:ui && npm run check:ssr
import '@angular/compiler';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';

const dist = resolve(import.meta.dirname, '../dist/ui');
const { exports: entries } = JSON.parse(readFileSync(resolve(dist, 'package.json'), 'utf8'));

registerHooks({
  resolve(specifier, context, next) {
    if (!specifier.startsWith('@vadem/ui')) return next(specifier, context);
    const entry = entries[specifier.replace('@vadem/ui', '.')];
    assert(entry?.default, `${specifier} is not exported`);
    return { url: pathToFileURL(resolve(dist, entry.default)).href, shortCircuit: true };
  },
});

const FIELD = (control) => `<vd-field label="Name" hint="Hint">${control}</vd-field>`;
const OPTIONS = '<vd-option value="a">One</vd-option><vd-option value="b">Two</vd-option>';
// [entry points, template, text or markup the server HTML must contain]
const EXAMPLES = [
  [
    ['item-list'],
    '<ul vdItemList><li vdItem unread><a vdItemTitle vdItemLink href="/">Inbox</a></li></ul>',
    /Inbox.*aria-label="Unread"/,
  ],
  [
    ['page-header'],
    '<header vdPageHeader><h1 vdPageHeaderTitle>Clients</h1></header>',
    /vd-page-header__text.*Clients/,
  ],
  [
    ['tab-bar', 'icon'],
    '<nav vdTabBar aria-label="Main"><a vdTabBarItem href="/" aria-current="page"><vd-icon name="activity" />Overview</a></nav>',
    /vd-tab-bar__label.*Overview/,
  ],
  [
    ['accordion'],
    '<div vdAccordion><details vdAccordionItem><summary>Q</summary>A</details></div>',
    'Q',
  ],
  [
    ['alert', 'badge', 'button', 'icon'],
    '<div vdAlert dismissible><p vdAlertTitle>Alert</p></div><span vdBadge dot>New</span><button vdButton loading>Save</button><vd-icon name="check" />',
    'Save',
  ],
  [
    ['alert-dialog'],
    '<vd-alert-dialog title="T" description="D" [action]="action" />',
    'vd-alert-dialog',
  ],
  [
    ['autocomplete', 'input'],
    '<input vdInput [vdAutocomplete]="a" /><vd-autocomplete #a [options]="[]" />',
    'vd-autocomplete',
  ],
  [
    ['avatar', 'kbd', 'stat', 'copy-button'],
    '<vd-avatar name="Olena K" /><vd-kbd keys="Mod+K" /><vd-stat label="Income" value="42" /><vd-copy-button value="x" />',
    'Income',
  ],
  [
    ['board', 'leaderboard'],
    '<vd-board label="B"><vd-board-column heading="H"><button vdBoardCell>200</button></vd-board-column></vd-board><ol vdLeaderboard><li vdLeaderboardRow [rank]="1" name="Olena" score="10"></li></ol>',
    'Olena',
  ],
  [
    ['bulk-bar', 'pagination', 'segmented'],
    '<vd-bulk-bar [count]="2" /><vd-pagination [pageCount]="9" /><vd-segmented value="a"><vd-segment value="a">Day</vd-segment></vd-segmented>',
    'Day',
  ],
  [
    ['calendar', 'date-range-picker'],
    '<vd-calendar /><vd-date-picker /><vd-date-range-picker />',
    'vd-calendar',
  ],
  [
    ['chart'],
    '<vd-donut-chart title="Donut" totalLabel="Total" [categories]="[\'a\',\'b\']" [values]="[1200,34]" /><vd-bar-chart title="Bars" [categories]="[\'a\']" [series]="series" /><vd-line-chart title="Lines" [categories]="[\'a\',\'b\']" [series]="series" /><vd-sparkline label="S" [values]="[1,2]" />',
    /1.?234/,
  ],
  [
    ['amount-input', 'color-picker', 'rating', 'range-slider', 'tag-input'],
    '<vd-amount-input currency="USD" [value]="1234.5" /><vd-color-picker /><vd-rating label="Rate" /><vd-range-slider label="Range" /><vd-tag-input />',
    /vd-amount-input__currency.*Rate/,
  ],
  [
    ['command', 'editable-text', 'expandable-text'],
    '<vd-command><vd-command-item value="a" label="Open">Open</vd-command-item></vd-command><vd-editable-text label="Edit" value="v" /><vd-expandable-text text="Long text" />',
    'Long text',
  ],
  [
    ['dialog', 'popover', 'tooltip'],
    '<dialog vdDialog #d="vdDialog"><h2 vdDialogTitle>Title</h2></dialog><button [vdPopoverTrigger]="p" vdTooltip="Tip">Open</button><div vdPopover #p="vdPopover">Body</div>',
    'Title',
  ],
  [
    ['field', 'input', 'number-input', 'password-input', 'search-input', 'time-input', 'otp-input'],
    FIELD('<input vdInput />') +
      '<vd-number-input><input type="number" vdNumberInput /></vd-number-input><vd-password-input><input type="password" vdPasswordInput /></vd-password-input><vd-search-input><input type="search" vdSearchInput /></vd-search-input><input type="time" vdTimeInput /><input vdOtpInput />',
    'Hint',
  ],
  [
    ['kanban', 'schedule', 'reorder-list'],
    '<vd-kanban [columns]="[]" /><vd-schedule [events]="[]" date="2026-10-20" /><vd-reorder-list [items]="[]" />',
    'vd-schedule',
  ],
  [
    ['menu'],
    '<button [vdMenuTrigger]="m">Menu</button><div vdMenu #m="vdMenu"><button vdMenuItem>Item</button></div>',
    'Item',
  ],
  [
    ['select'],
    `<vd-select>${OPTIONS}</vd-select><vd-combobox>${OPTIONS}</vd-combobox><vd-multi-select [value]="['a']">${OPTIONS}</vd-multi-select>`,
    'Two',
  ],
  [
    ['sidebar', 'splitter', 'toolbar', 'scroll-area'],
    '<vd-sidebar-layout><ng-template vdSidebar>Side</ng-template>Main</vd-sidebar-layout><div vdToolbar label="T"></div><div vdScrollArea label="S">Scroll</div>',
    'Main',
  ],
  [
    ['stepper', 'timeline'],
    '<nav vdStepper label="L"><button vdStep value="a" completed>One</button><button vdStep value="b">Two</button></nav><ol vdTimeline><li vdTimelineItem status="success">Done</li></ol>',
    'Done',
  ],
  [
    ['table', 'tree'],
    '<table vdTable><thead><tr><th vdSortHeader="a">A</th></tr></thead></table><ul vdTree><li vdTreeItem value="a" label="Root">Root</li></ul>',
    'Root',
  ],
  [
    ['tabs'],
    '<vd-tabs><div vdTabList><button vdTab value="a">A</button><button vdTab value="b">B</button></div><div vdTabPanel value="a">First</div><div vdTabPanel value="b">Second</div></vd-tabs>',
    'First',
  ],
  [
    ['toast', 'upload-list', 'dropzone', 'progress'],
    '<vd-toaster /><ul vdUploadList [files]="[]"></ul><label vdDropzone><input type="file" /></label><vd-progress-ring label="Wait" />',
    'Wait',
  ],
];

const failures = [];
let current = '';
const report = (error) => failures.push(`${current}: ${error?.stack ?? error}`);
const consoleError = console.error;
// An error outside the render promise leaves it pending, so stop here.
const abort = (error) => {
  report(error);
  consoleError(failures.join('\n\n'));
  process.exit(1);
};
process.on('uncaughtException', abort);
process.on('unhandledRejection', abort);
console.error = (...args) => report(args.map((arg) => arg?.stack ?? String(arg)).join(' '));

for (const [names, template, expected] of EXAMPLES) {
  current = names.join(', ');
  try {
    const modules = await Promise.all(names.map((name) => import(`@vadem/ui/${name}`)));
    const imports = modules.flatMap((module) =>
      Object.values(module).filter((value) => value?.ɵcmp || value?.ɵdir),
    );
    class App {
      action = async () => undefined;
      series = [{ name: 'Series', values: [1, 2] }];
    }
    Component({ selector: 'app-root', template, imports: [...new Set(imports)] })(App);
    const html = await renderApplication(
      (context) =>
        bootstrapApplication(
          App,
          { providers: [provideZonelessChangeDetection(), provideServerRendering()] },
          context,
        ),
      {
        document: '<html><body><app-root></app-root></body></html>',
        url: 'http://localhost/',
        allowedHosts: ['localhost'],
      },
    );
    assert.match(html, expected instanceof RegExp ? expected : new RegExp(expected));
  } catch (error) {
    report(error);
  }
}
await new Promise((done) => setTimeout(done, 100));

if (failures.length) {
  consoleError(failures.join('\n\n'));
  process.exit(1);
}
console.log(`Server rendering verified: ${EXAMPLES.length} examples.`);
process.exit(0);
