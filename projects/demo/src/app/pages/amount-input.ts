import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { VdAmountInput } from '@vadem/ui/amount-input';
import { VdField } from '@vadem/ui/field';
import { DemoUkrainian } from '../shell/ukrainian';

@Component({
  selector: 'demo-amount-input',
  imports: [DemoUkrainian, VdAmountInput, VdField, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="demo-page-head">
      <p class="vd-eyebrow">Components / Amount input</p>
      <h1>Amount input</h1>
      <p>Type a price or quantity. Press Enter or leave the field to see the formatted amount.</p>
    </header>
    <section class="demo-section" aria-labelledby="amount-currencies">
      <div class="demo-section__head"><h2 id="amount-currencies">Currencies and sizes</h2></div>
      <div lang="uk" class="demo-grid" style="--demo-min: 18rem">
        <div class="demo-panel">
          <vd-field label="Ціна у гривнях"
            ><vd-amount-input locale="uk" currency="UAH" size="sm" placeholder="0,00"
          /></vd-field>
        </div>
        <div class="demo-panel">
          <vd-field label="Ціна в доларах США"
            ><vd-amount-input locale="uk" currency="USD" [value]="1250.5"
          /></vd-field>
        </div>
        <div class="demo-panel">
          <vd-field label="Ціна в єнах"
            ><vd-amount-input locale="uk" currency="JPY" size="lg" [value]="150000"
          /></vd-field>
        </div>
      </div>
    </section>
    <section class="demo-section" aria-labelledby="amount-validation">
      <div class="demo-section__head">
        <h2 id="amount-validation">Reactive form and range limits</h2>
      </div>
      <div lang="uk" class="demo-grid" style="--demo-min: 18rem">
        <div class="demo-panel">
          <vd-field label="Сума переказу у гривнях" error="Укажіть суму переказу.">
            <vd-amount-input locale="uk" currency="UAH" [formControl]="transfer"
          /></vd-field>
        </div>
        <div class="demo-panel">
          <vd-field label="Коригування залишку" hint="Від −100 до 100 кг">
            <vd-amount-input locale="uk" [minValue]="-100" [maxValue]="100"
          /></vd-field>
        </div>
      </div>
    </section>
    <section class="demo-section" aria-labelledby="amount-states">
      <div class="demo-section__head">
        <h2 id="amount-states">Read-only, disabled and right-to-left</h2>
      </div>
      <div lang="uk" class="demo-grid" style="--demo-min: 18rem">
        <div class="demo-panel">
          <vd-field label="Загальна вартість замовлення з урахуванням доставки та знижки у гривнях"
            ><vd-amount-input locale="uk" currency="UAH" [value]="7800" readonly
          /></vd-field>
        </div>
        <div class="demo-panel">
          <vd-field label="Знижка у гривнях"
            ><vd-amount-input locale="uk" currency="UAH" [value]="350" disabled
          /></vd-field>
        </div>
        <div class="demo-panel" dir="rtl">
          <vd-field label="Сума в доларах США"
            ><vd-amount-input locale="ar" currency="USD" [value]="2300.5"
          /></vd-field>
        </div>
      </div>
    </section>
  `,
})
export default class AmountInputPage {
  protected readonly transfer = new FormControl<number | null>(null, Validators.required);
  constructor() {
    this.transfer.markAsTouched();
  }
}
