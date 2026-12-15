import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { VdButton } from '@vadem/ui/button';
import { VdChoice, VdField } from '@vadem/ui/field';
import { VdInput } from '@vadem/ui/input';
import { VdOption, VdSelect } from '@vadem/ui/select';
import { VdSwitch } from '@vadem/ui/switch';
import type { WorkshopProperty } from './workshop-properties';

export interface WorkshopSection {
  readonly key: string;
  readonly title: string;
}

@Component({
  selector: 'demo-workshop-example-panel',
  imports: [VdButton, VdChoice, VdField, VdSelect, VdOption, VdInput, VdSwitch],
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
                  <vd-option [value]="value">{{ value }}</vd-option>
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
  `,
})
export class WorkshopExamplePanel {
  readonly sections = input.required<readonly WorkshopSection[]>();
  readonly properties = input.required<readonly WorkshopProperty[]>();
  readonly product = input(false);
  readonly section = model('');
  readonly density = model('');
  readonly rightToLeft = model(false);
  readonly narrowCanvas = model(false);
}
