import { Component } from '@angular/core';

const FIELD = (control) => `<vd-field label="Name" hint="Hint">${control}</vd-field>`;
const OPTIONS = '<vd-option value="a">One</vd-option><vd-option value="b">Two</vd-option>';
// [entry points, template, text or markup the server HTML must contain]
export const EXAMPLES = [
  [
    ['data-grid'],
    `<vd-data-grid [columns]="[{key:'name',label:'Item',type:'text'}]" [rows]="[{id:1,name:'Milk'}]" rowKey="id" label="Prices" />`,
    /role="grid"[\s\S]*Milk/,
  ],
  [
    ['table'],
    `<table vdTable vdDataTable [columns]="[{key:'city',width:160,pinned:'start'}]" multiSort [sorts]="[{key:'city',direction:'ascending'}]">
      <thead><tr><th vdTableColumn="city" vdSortHeader="city">City<vd-column-resize /></th></tr></thead>
      <tbody><tr><td vdTableColumn="city"><button vdRowToggle="details" [expanded]="true"></button></td></tr>
      <tr vdRowDetail id="details"><td>Kyiv</td></tr></tbody></table>`,
    /aria-sort="ascending"[\s\S]*aria-valuenow="160"[\s\S]*aria-controls="details"[\s\S]*Kyiv/,
  ],
  [
    ['virtual'],
    `<div [vdVirtual]="10000" [vdVirtualRowHeight]="40" #v="vdVirtual" style="overflow:auto;height:400px">
      <div aria-hidden="true" [style.height.px]="v.before()"></div>
      @for (item of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].slice(v.start(), v.end()); track item) {
        <div [vdVirtualRow]="item" style="height:40px">{{item}}</div>
      }
      <div aria-hidden="true" [style.height.px]="v.after()"></div>
    </div>`,
    /data-vd-virtual-row="14"[\s\S]*399400px/,
  ],
  [
    ['hover-card'],
    '<a href="/profile" [vdHoverCardTrigger]="p">Profile</a><div vdHoverCard #p="vdHoverCard">Preview</div>',
    /popover="manual".*Preview/,
  ],
  [
    ['table-of-contents'],
    `<vd-table-of-contents [items]="[{id:'start',label:'Start'}]" />`,
    /^(?![\s\S]*aria-current)[\s\S]*#start"/,
  ],
  [
    ['gallery'],
    `<vd-gallery [items]="[{src:'data:image/gif;base64,R0lGODlhAQABAAAAACw=',alt:'Mountain'}]" />`,
    /data:image\/gif.*Mountain/,
  ],
  [
    ['input', 'input-mask'],
    '<input vdInput vdMask="+38 (000) 000-00-00" type="tel" />',
    /type="tel".*class="vd-input"/,
  ],
  [
    ['notification-list'],
    `<vd-notification-list [items]="[{id:'1',title:'New message',date:'2026-01-10T09:00:00Z'}]" />`,
    /Notifications.*New message/,
  ],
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
    ['date-time-input', 'field'],
    FIELD('<vd-date-time-input value="2026-10-08T09:30" />'),
    /vd-date-picker.*vd-time-input/,
  ],
  [
    ['month-picker'],
    '<vd-month-picker value="2026-10" locale="en" /><vd-month-picker mode="year" value="2026"/>',
    /October 2026.*2026/,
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
    ['heatmap'],
    '<vd-heatmap title="Activity" [rows]="[\'Mon\',\'Tue\']" [columns]="[\'09:00\',\'12:00\']" [values]="[[10,null],[25,50]]" />',
    /vd-heatmap[\s\S]*Activity[\s\S]*10[\s\S]*50/,
  ],
  [
    ['scatter-chart'],
    '<vd-scatter-chart title="Latency" xLabel="ms" yLabel="%" [series]="[{name:\'Kyiv\',points:[{x:120,y:99}]},{name:\'Warsaw\',points:[{x:150,y:98}]}]" />',
    /vd-scatter-chart[\s\S]*Latency[\s\S]*Kyiv[\s\S]*Warsaw/,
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
    `<vd-kanban [columns]="[]" /><vd-schedule [events]="[]" date="2026-10-20" /><vd-schedule view="day" date="2026-10-20" selectable [resources]="[{id:'a',title:'Olena'}]" [events]="[{id:'1',title:'Call',start:'2026-10-20T09:00',end:'2026-10-20T10:00'}]" /><vd-reorder-list [items]="[]" />`,
    /vd-schedule[\s\S]*Olena[\s\S]*Unassigned/,
  ],
  [
    ['menu'],
    '<button [vdMenuTrigger]="m">Menu</button><div vdMenu #m="vdMenu"><button vdMenuItem>Item</button></div>',
    'Item',
  ],
  [
    ['select'],
    `<vd-select [items]="[{value:'a',label:'Alpha'}]" value="a" /><vd-select>${OPTIONS}</vd-select><vd-combobox>${OPTIONS}</vd-combobox><vd-multi-select [value]="['a']">${OPTIONS}</vd-multi-select>`,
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
    ['filter-builder'],
    `<vd-filter-builder [fields]="[{id:'city',label:'City',type:'text'}]" [value]="{id:'root',match:'all',items:[{id:'a',field:'city',operator:'contains',value:'Kyiv'}]}" />`,
    'Kyiv',
  ],
  [
    ['tree-select', 'tree'],
    '<vd-tree-select placeholder="Folder" checkable><ul vdTree><li vdTreeItem value="a" label="Reports" lazy></li></ul></vd-tree-select>',
    'Reports',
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

export async function exampleApp([names, template]) {
  const modules = await Promise.all(names.map((name) => import(`@vadem/ui/${name}`)));
  const imports = modules.flatMap((module) =>
    Object.values(module).filter((value) => value?.ɵcmp || value?.ɵdir),
  );
  class App {
    action = async () => undefined;
    series = [{ name: 'Series', values: [1, 2] }];
  }
  Component({ selector: 'app-root', template, imports: [...new Set(imports)] })(App);
  return App;
}
