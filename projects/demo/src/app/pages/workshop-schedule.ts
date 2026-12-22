import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VdButton } from '@vadem/ui/button';
import { VdDatePicker, type VdIsoDate } from '@vadem/ui/calendar';
import { VdDateRangePicker, type VdDateRange } from '@vadem/ui/date-range-picker';
import { VdField } from '@vadem/ui/field';
import { VdTimeInput } from '@vadem/ui/time-input';

@Component({
  selector: 'demo-workshop-schedule',
  imports: [FormsModule, VdButton, VdDatePicker, VdDateRangePicker, VdField, VdTimeInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section lang="uk" class="demo-panel" aria-labelledby="workshop-schedule-title">
      <header>
        <h2 id="workshop-schedule-title">Планування звіту</h2>
        <p>Оберіть період звіту, дату й час його надсилання.</p>
      </header>
      <div class="schedule-fields">
        <vd-field label="Період звіту">
          <vd-date-range-picker
            locale="uk"
            groupLabel="Період звіту"
            startLabel="Початок"
            endLabel="Кінець"
            openLabel="Відкрити календар періоду"
            pickerLabel="Оберіть період звіту"
            previousLabel="Попередній місяць"
            nextLabel="Наступний місяць"
            startInstruction="Оберіть дату початку"
            endInstruction="Оберіть дату кінця"
            [(value)]="period"
          />
          <div class="schedule-presets" role="group" aria-label="Швидкий вибір періоду">
            @for (preset of presets; track preset.label) {
              <button
                vdButton
                type="button"
                size="sm"
                [variant]="isPresetActive(preset.range) ? 'secondary' : 'ghost'"
                [attr.aria-pressed]="isPresetActive(preset.range)"
                (click)="period.set(preset.range)"
              >
                {{ preset.label }}
              </button>
            }
          </div>
        </vd-field>
        <vd-field label="Дата надсилання">
          <vd-date-picker
            locale="uk"
            openLabel="Відкрити календар надсилання"
            dialogLabel="Оберіть дату надсилання"
            previousLabel="Попередній місяць"
            nextLabel="Наступний місяць"
            [(value)]="date"
          />
        </vd-field>
        <vd-field label="Час надсилання">
          <input
            vdTimeInput
            type="time"
            hoursLabel="Год"
            minutesLabel="Хв"
            pickerLabel="Оберіть час надсилання"
            emptyLabel="Немає доступного часу"
            [(ngModel)]="time"
          />
        </vd-field>
      </div>
    </section>
  `,
  styles: `
    h2 {
      font-size: var(--vd-text-xl);
    }

    header p {
      margin-block-start: var(--vd-space-1);
      color: var(--vd-color-text-muted);
    }

    .schedule-fields {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr));
      align-items: start;
      gap: var(--vd-space-4);
      margin-block-start: var(--vd-space-4);
      max-inline-size: 42rem;
    }

    .schedule-fields vd-field:first-child {
      grid-column: 1 / -1;
    }

    .schedule-presets {
      display: flex;
      flex-wrap: wrap;
      gap: var(--vd-space-1);
      margin-block-start: var(--vd-space-2);
    }
  `,
})
export class WorkshopSchedule {
  readonly period = model<VdDateRange | null>(null);
  readonly date = model<VdIsoDate | null>(null);
  readonly time = model('09:00');

  protected readonly presets: readonly { readonly label: string; readonly range: VdDateRange }[] = [
    { label: '7 днів', range: { start: '2026-10-01', end: '2026-10-07' } },
    { label: 'Цей місяць', range: { start: '2026-10-01', end: '2026-10-31' } },
    { label: 'Квартал', range: { start: '2026-10-01', end: '2026-12-31' } },
  ];

  protected isPresetActive(range: VdDateRange): boolean {
    const current = this.period();
    return !!current && current.start === range.start && current.end === range.end;
  }
}
