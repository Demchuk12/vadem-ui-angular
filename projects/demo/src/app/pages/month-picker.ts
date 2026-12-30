import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { VdMonthPicker } from '@vadem/ui/month-picker';
import { VdField } from '@vadem/ui/field';
import { DemoUkrainian } from '../shell/ukrainian';

@Component({
  selector: 'demo-month-picker',
  imports: [DemoUkrainian, VdMonthPicker, VdField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="demo-page-head">
      <p class="vd-eyebrow">Components / Experimental</p>
      <h1>Month picker</h1>
      <p lang="uk">Вибір місяця або року для звітів і планування.</p>
    </header>
    <section class="demo-section" lang="uk">
      <div class="demo-section__head">
        <h2>Період звіту</h2>
        <p>
          Стрілки переміщують фокус, Enter підтверджує вибір, Delete або кнопка «Очистити» очищує
          поле.
        </p>
      </div>
      <div class="demo-grid">
        <div class="demo-panel">
          <vd-field label="Звітний місяць" hint="Від жовтня 2025 до березня 2027 року">
            <vd-month-picker locale="uk" [(value)]="month" min="2025-10" max="2027-03" clearable />
          </vd-field>
          <p class="vd-eyebrow">{{ month() ?? 'Місяць не обрано' }}</p>
        </div>
        <div class="demo-panel">
          <vd-field label="Рік для порівняння">
            <vd-month-picker locale="uk" mode="year" [(value)]="year" min="2000" max="2035" />
          </vd-field>
        </div>
      </div>
    </section>
    <section class="demo-section" lang="uk">
      <div class="demo-section__head"><h2>Розміри та стани поля</h2></div>
      <div class="demo-grid">
        <div class="demo-panel">
          <vd-field label="Місяць завершення фінансового періоду" error="Укажіть місяць"
            ><vd-month-picker locale="uk" invalid required size="sm"
          /></vd-field>
        </div>
        <div class="demo-panel">
          <vd-field label="Початок обліку"
            ><vd-month-picker locale="uk" value="2025-10" readonly size="lg"
          /></vd-field>
        </div>
        <div class="demo-panel">
          <vd-field label="Наступний звіт"><vd-month-picker locale="uk" disabled /></vd-field>
        </div>
        <div class="demo-panel" dir="rtl" lang="ar">
          <vd-field label="شهر التقرير"
            ><vd-month-picker value="2026-03" locale="ar-EG"
          /></vd-field>
        </div>
      </div>
    </section>
  `,
})
export default class MonthPickerPage {
  readonly month = signal<string | null>('2026-10');
  readonly year = signal<string | null>('2025');
}
