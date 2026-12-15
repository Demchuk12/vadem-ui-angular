import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { VdButton } from '@vadem/ui/button';
import { VdCopyButton } from '@vadem/ui/copy-button';
import { VdChoice, VdField } from '@vadem/ui/field';
import { VdInput } from '@vadem/ui/input';
import { VdOption, VdSelect } from '@vadem/ui/select';
import { VdSwitch } from '@vadem/ui/switch';
import type { WorkshopProperty } from './workshop-properties';

export interface WorkshopSection {
  readonly key: string;
  readonly title: string;
}

const ENTRY_OVERRIDES: Record<string, { entry: string; symbols: string; tag: string }> = {
  choice: {
    entry: '@vadem/ui/checkbox',
    symbols: 'VdCheckbox',
    tag: '<label vdChoice><input type="checkbox" vdCheckbox />Label</label>',
  },
  card: {
    entry: '@vadem/ui/card',
    symbols: 'VdCard',
    tag: '<article vdCard>…</article>',
  },
  'multi-select': {
    entry: '@vadem/ui/select',
    symbols: 'VdMultiSelect, VdOption',
    tag: '<vd-multi-select [(value)]="selected">\n  <vd-option value="a">Option A</vd-option>\n</vd-multi-select>',
  },
  select: {
    entry: '@vadem/ui/select',
    symbols: 'VdSelect, VdOption',
    tag: '<vd-select [(value)]="value">\n  <vd-option value="a">Option A</vd-option>\n</vd-select>',
  },
  chart: {
    entry: '@vadem/ui/chart',
    symbols: 'VdBarChart',
    tag: '<vd-bar-chart [categories]="days" [series]="series" highlight="max" />',
  },
  schedule: {
    entry: '@vadem/ui/schedule',
    symbols: 'VdSchedule',
    tag: '<vd-schedule [events]="events()" [(view)]="view" [(date)]="date" />',
  },
  dialog: {
    entry: '@vadem/ui/dialog',
    symbols: 'VD_DIALOG',
    tag: '<dialog vdDialog #dlg="vdDialog">…</dialog>',
  },
  tabs: {
    entry: '@vadem/ui/tabs',
    symbols: 'VD_TABS',
    tag: '<vd-tabs [(value)]="tab">\n  <div vdTabList><button vdTab value="a">Tab A</button></div>\n  <div vdTabPanel value="a">…</div>\n</vd-tabs>',
  },
  table: {
    entry: '@vadem/ui/table',
    symbols: 'VD_TABLE',
    tag: '<table vdTable>…</table>',
  },
};

const CHOICE_LABELS: Readonly<Record<string, string>> = {
  all: 'Усі',
  paid: 'Оплачено',
  due: 'Очікує',
  overdue: 'Прострочено',
  draft: 'Чернетка',
  day: 'День',
  week: 'Тиждень',
  month: 'Місяць',
  agenda: 'Список',
  vertical: 'Вертикально',
  horizontal: 'Горизонтально',
  sm: 'Малий',
  md: 'Середній',
  lg: 'Великий',
  top: 'Згори',
  bottom: 'Знизу',
  start: 'На початку',
  end: 'У кінці',
  auto: 'Авто',
  apple: 'Apple',
  other: 'Інші',
  overview: 'Огляд',
  deploys: 'Розгортання',
  logs: 'Логи',
  settings: 'Налаштування',
  locked: 'Заблоковано',
  ready: 'Готово',
  won: 'Перемога',
  spent: 'Використано',
};

function pascalCase(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('');
}

@Component({
  selector: 'demo-workshop-example-panel',
  imports: [VdButton, VdCopyButton, VdChoice, VdField, VdSelect, VdOption, VdInput, VdSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="demo-panel" aria-label="Властивості прикладу">
      <h2>Властивості</h2>
      @if (sections().length) {
        <vd-field label="Стан прикладу">
          <vd-select size="sm" [value]="section()" (valueChange)="section.set($event ?? '')">
            @if (!product()) {
              <vd-option value="">Усі стани</vd-option>
            }
            @for (entry of sections(); track entry.key) {
              <vd-option [value]="entry.key">{{ entry.title }}</vd-option>
            }
          </vd-select>
        </vd-field>
      }
      @for (property of properties(); track property.label) {
        @switch (property.kind) {
          @case ('action') {
            <button vdButton type="button" size="sm" variant="secondary" (click)="property.run()">
              {{ property.label }}
            </button>
          }
          @case ('text') {
            <vd-field [label]="property.label">
              <input
                vdInput
                size="sm"
                [value]="property.read()"
                #text
                (input)="property.write(text.value)"
              />
            </vd-field>
          }
          @case ('toggle') {
            <label vdChoice>
              <input
                type="checkbox"
                vdSwitch
                #toggle
                [checked]="property.read()"
                (change)="property.write(toggle.checked)"
              />
              {{ property.label }}
            </label>
          }
          @case ('choice') {
            <vd-field [label]="property.label">
              <vd-select
                size="sm"
                [value]="property.read()"
                (valueChange)="property.write($event ?? '')"
              >
                @for (value of property.values; track value) {
                  <vd-option [value]="value">{{ choiceLabel(value) }}</vd-option>
                }
              </vd-select>
            </vd-field>
          }
          @case ('number') {
            <vd-field [label]="property.label">
              <input
                vdInput
                size="sm"
                type="number"
                [min]="property.min"
                [max]="property.max"
                [value]="property.read()"
                #number
                (change)="property.write(number.valueAsNumber); number.value = '' + property.read()"
              />
            </vd-field>
          }
        }
      }
      <h3>Полотно</h3>
      <vd-field label="Щільність">
        <vd-select size="sm" [value]="density()" (valueChange)="density.set($event ?? '')">
          <vd-option value="">Як у галереї</vd-option>
          <vd-option value="compact">Компактна</vd-option>
          <vd-option value="default">Звичайна</vd-option>
          <vd-option value="comfortable">Простора</vd-option>
        </vd-select>
      </vd-field>
      <label vdChoice
        ><input
          type="checkbox"
          vdSwitch
          #rtl
          [checked]="rightToLeft()"
          (change)="rightToLeft.set(rtl.checked)"
        />Напрямок RTL</label
      >
      <label vdChoice
        ><input
          type="checkbox"
          vdSwitch
          #narrow
          [checked]="narrowCanvas()"
          (change)="narrowCanvas.set(narrow.checked)"
        />Вузьке полотно</label
      >
      @if (example()) {
        <div class="workshop-code">
          <div class="workshop-code__head">
            <h3>Код</h3>
            <vd-copy-button
              size="sm"
              [value]="snippet()"
              label="Копіювати"
              copyingLabel="Копіювання"
              copiedLabel="Скопійовано"
              errorLabel="Повторити"
            />
          </div>
          <details class="workshop-code__details">
            <summary>Angular-шаблон</summary>
            <pre dir="ltr"><code>{{ snippet() }}</code></pre>
          </details>
        </div>
      }
    </aside>
  `,
  styles: `
    aside {
      display: grid;
      min-inline-size: 0;
      align-content: start;
      gap: var(--vd-space-4);
    }
    /* On wide screens the host supplies the hairline and spacing; the panel itself is not a box. */
    @container (width >= 42rem) {
      aside {
        padding: 0;
        border: 0;
        border-radius: 0;
        background: transparent;
        box-shadow: none;
      }
    }
    h2 {
      font-size: var(--vd-text-md);
    }
    h3 {
      font-size: var(--vd-text-sm);
      padding-block-start: var(--vd-space-3);
      border-block-start: var(--vd-border-width) solid var(--vd-color-border);
    }
    .workshop-code {
      display: grid;
      gap: var(--vd-space-2);
      padding-block-start: var(--vd-space-3);
      border-block-start: var(--vd-border-width) solid var(--vd-color-border);
    }
    .workshop-code__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--vd-space-2);
    }
    .workshop-code__head h3 {
      margin: 0;
      padding: 0;
      border: 0;
    }
    .workshop-code__details summary {
      color: var(--vd-color-text-muted);
      font-size: var(--vd-text-xs);
      cursor: pointer;
    }
    .workshop-code__details pre {
      margin: var(--vd-space-2) 0 0;
      padding: var(--vd-space-3);
      overflow-x: auto;
      border: var(--vd-border-width) solid var(--vd-color-border);
      border-radius: var(--vd-radius-control);
      background: var(--vd-color-surface-sunken);
      font-family: var(--vd-font-mono);
      font-size: var(--vd-text-xs);
      line-height: var(--vd-leading-relaxed);
    }
  `,
})
export class WorkshopExamplePanel {
  readonly example = input('');
  readonly sections = input.required<readonly WorkshopSection[]>();
  readonly properties = input.required<readonly WorkshopProperty[]>();
  readonly product = input(false);
  readonly section = model('');
  readonly density = model('');
  readonly rightToLeft = model(false);
  readonly narrowCanvas = model(false);

  protected choiceLabel(value: string): string {
    return CHOICE_LABELS[value] ?? value;
  }

  protected readonly snippet = computed(() => {
    const slug = this.example().trim();
    if (!slug) return '';
    const spec = ENTRY_OVERRIDES[slug] ?? {
      entry: `@vadem/ui/${slug}`,
      symbols: `Vd${pascalCase(slug)}`,
      tag: `<vd-${slug} />`,
    };
    const stateLines = this.properties()
      .filter((prop) => prop.kind !== 'action')
      .map((prop) => `// ${prop.label}: ${JSON.stringify(prop.read())}`);
    const wrapperAttrs = [
      this.density() ? `data-density="${this.density()}"` : '',
      this.rightToLeft() ? 'dir="rtl"' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const template = wrapperAttrs ? `<div ${wrapperAttrs}>\n  ${spec.tag}\n</div>` : spec.tag;
    const header = `import { ${spec.symbols} } from '${spec.entry}';`;
    return [header, ...stateLines, '', template].join('\n');
  });
}
