import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { VdDateTimeInput } from '@vadem/ui/date-time-input';
import { VdField } from '@vadem/ui/field';
import { DemoUkrainian } from '../shell/ukrainian';

@Component({
  selector: 'demo-date-time-input',
  imports: [DemoUkrainian, VdDateTimeInput, VdField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="demo-page-head">
      <p class="vd-eyebrow">Components / Experimental</p>
      <h1>Date time input</h1>
      <p lang="uk">Дата й час у місцевому форматі без перерахунку часового поясу.</p>
    </header>
    <section class="demo-section" lang="uk">
      <div class="demo-section__head"><h2>Запланувати зустріч</h2></div>
      <div class="demo-panel">
        <vd-field
          label="Початок зустрічі"
          hint="З 9:00 8 жовтня до 18:00 10 жовтня 2026 року, крок 15 хвилин."
        >
          <vd-date-time-input
            locale="uk"
            [(value)]="start"
            minDateTime="2026-10-08T09:00"
            maxDateTime="2026-10-10T18:00"
            [minuteStep]="15"
            required
          />
        </vd-field>
        <p class="vd-eyebrow">{{ start() ?? 'Додайте дату й час' }}</p>
      </div>
    </section>
    <section class="demo-section" lang="uk">
      <div class="demo-section__head"><h2>Розміри та стани поля</h2></div>
      <div class="demo-grid">
        <div class="demo-panel">
          <vd-field label="Завершення приймання матеріалів" error="Виберіть інший час"
            ><vd-date-time-input locale="uk" invalid size="sm"
          /></vd-field>
        </div>
        <div class="demo-panel">
          <vd-field label="Час відправлення"
            ><vd-date-time-input locale="uk" value="2026-10-10T15:30" readonly size="lg"
          /></vd-field>
        </div>
        <div class="demo-panel">
          <vd-field label="Нагадування"><vd-date-time-input disabled locale="uk" /></vd-field>
        </div>
        <div class="demo-panel" dir="rtl" lang="ar">
          <vd-field label="موعد الاجتماع"
            ><vd-date-time-input value="2026-10-10T12:30" locale="ar-EG"
          /></vd-field>
        </div>
      </div>
    </section>
  `,
})
export default class DateTimeInputPage {
  readonly start = signal<string | null>('2026-10-08T09:30');
}
