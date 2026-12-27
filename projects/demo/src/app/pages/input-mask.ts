import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, pattern } from '@angular/forms/signals';
import { VdField } from '@vadem/ui/field';
import { VdInput } from '@vadem/ui/input';
import { VdInputMask, vdUnmask } from '@vadem/ui/input-mask';
import { vdLocaleProvider, vdLocaleUk } from '@vadem/ui/locale';

@Component({
  imports: [FormsModule, ReactiveFormsModule, FormField, VdField, VdInput, VdInputMask],
  providers: [vdLocaleProvider(vdLocaleUk)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="demo-page-head">
      <p class="vd-eyebrow">Форми / Input mask</p>
      <h1>Input mask</h1>
      <p>
        Форматує введення на звичайному текстовому полі без власного CVA. Працює з Reactive Forms,
        ngModel і Signal Forms, підтримує вставку, видалення через розділювачі, скасування та IME.
      </p>
    </header>
    <section class="demo-section" aria-labelledby="mask-formats">
      <div class="demo-section__head">
        <h2 id="mask-formats">Основні формати та форми</h2>
      </div>
      <div class="demo-grid" style="--demo-min: 18rem">
        <div class="demo-panel demo-stack">
          <vd-field label="Телефон" hint="+38 (000) 000-00-00" error="Введіть усі цифри номера">
            <input
              vdInput
              vdMask="+38 (000) 000-00-00"
              type="tel"
              inputmode="tel"
              autocomplete="tel"
              [formControl]="phone"
            />
          </vd-field>
          <p class="demo-token">Без маски: {{ phoneRaw() || '—' }}</p>
        </div>
        <div class="demo-panel demo-stack">
          <vd-field label="Дата народження" hint="00.00.0000" error="Введіть повну дату">
            <input vdInput vdMask="00.00.0000" inputmode="numeric" [(ngModel)]="birthDate" />
          </vd-field>
          <p class="demo-token">Модель: {{ birthDate() || '—' }}</p>
        </div>
        <div class="demo-panel demo-stack">
          <vd-field
            label="Номер картки"
            hint="0000 0000 0000 0000"
            error="Введіть усі 16 цифр картки"
          >
            <input
              vdInput
              vdMask="0000 0000 0000 0000"
              inputmode="numeric"
              autocomplete="cc-number"
              [formField]="card"
            />
          </vd-field>
          <p class="demo-token">Без маски: {{ cardRaw() || '—' }}</p>
        </div>
      </div>
    </section>
    <section class="demo-section" aria-labelledby="mask-states">
      <div class="demo-section__head">
        <h2 id="mask-states">Літери, стани та справа наліво</h2>
      </div>
      <div class="demo-grid" style="--demo-min: 18rem">
        <div class="demo-panel">
          <vd-field label="Номерний знак" hint="aa-0000-aa (літери будь-якої абетки)">
            <input vdInput vdMask="aa-0000-aa" />
          </vd-field>
        </div>
        <div class="demo-panel">
          <vd-field label="Контактний номер (лише читання)">
            <input
              vdInput
              vdMask="+38 (000) 000-00-00"
              type="tel"
              readonly
              value="+38 (067) 123-45-67"
            />
          </vd-field>
        </div>
        <div class="demo-panel" dir="rtl" lang="ar">
          <vd-field label="رقم الرمز" hint="000-000">
            <input vdInput vdMask="000-000" inputmode="numeric" />
          </vd-field>
        </div>
      </div>
    </section>
  `,
  styles: `
    .demo-stack {
      display: grid;
      gap: var(--vd-space-2);
    }
  `,
})
export default class InputMaskPage {
  protected readonly phone = new FormControl('');
  private readonly phoneText = toSignal(this.phone.valueChanges, { initialValue: '' });
  protected readonly phoneRaw = computed(() =>
    vdUnmask(this.phoneText() ?? '', '+38 (000) 000-00-00'),
  );
  protected readonly birthDate = signal('');
  protected readonly cardValue = signal('');
  protected readonly card = form(this.cardValue, (path) =>
    pattern(path, /^\d{4} \d{4} \d{4} \d{4}$/),
  );
  protected readonly cardRaw = computed(() => vdUnmask(this.cardValue(), '0000 0000 0000 0000'));
}
