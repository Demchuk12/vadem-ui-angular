import { workshopChoice } from './workshop-properties';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { VdButton } from '@vadem/ui/button';
import { VdField } from '@vadem/ui/field';
import { VdIcon } from '@vadem/ui/icon';
import { VdCombobox, VdOption, VdSelect } from '@vadem/ui/select';

const surnames =
  'Шевченко Коваленко Бондаренко Мельник Бойко Ткаченко Кравченко Олійник Коваль Петренко Мороз Савченко Лисенко Романенко Паламарчук Поліщук Марченко Кравець Левченко Руденко Іваненко Гриценко Захарченко Павленко Клименко Кучер Литвиненко Василенко Гончаренко Шевчук Дорошенко Кузьменко'.split(
    ' ',
  );
const people =
  'Анна Богдан Вікторія Ганна Дмитро Євген Жанна Злата Іван Катерина Леся Марія Назар Олена Петро Роман Софія Тарас Юлія Ярослав Андрій Валерія Григорій Денис Ірина Максим Наталія Олег Соломія Юрій Яна Остап'
    .split(' ')
    .flatMap((first) => surnames.map((last) => first + ' ' + last));

@Component({
  selector: 'demo-select',
  imports: [ReactiveFormsModule, VdButton, VdField, VdIcon, VdCombobox, VdOption, VdSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="demo-page-head">
      <p class="vd-eyebrow">Components / Select · Combobox</p>
      <h1>Select</h1>
      <p>Use Select for one choice from a fixed list, such as a city or a role.</p>
    </header>

    <section class="demo-section" aria-labelledby="select">
      <div class="demo-section__head">
        <h2 id="select">Choose a city or role</h2>
      </div>
      <div lang="uk" class="demo-panel demo-form-grid">
        <vd-field label="Місто" hint="Відображається у профілі" error="Оберіть місто">
          <vd-select [size]="exampleSize()" [formControl]="city" placeholder="Оберіть місто">
            @for (c of cities; track c.value) {
              <vd-option [value]="c.value" [disabled]="c.disabled ?? false">{{
                c.label
              }}</vd-option>
            }
          </vd-select>
        </vd-field>
        <vd-field label="Роль">
          <vd-select [(value)]="role">
            <vd-icon slot="start" [name]="roleIcon()" />
            @for (item of roles; track item.value) {
              <vd-option [value]="item.value"
                ><vd-icon [name]="item.icon" />{{ item.label }}</vd-option
              >
            }
          </vd-select>
        </vd-field>
        <vd-field label="Недоступний">
          <vd-select value="a" disabled>
            <vd-option value="a">Заблоковано політикою</vd-option>
          </vd-select>
        </vd-field>
      </div>
      <div class="demo-actions">
        <button vdButton size="sm" (click)="city.markAsTouched()">Перевірити</button>
        <span class="demo-token">city: {{ cityValue() }} · role: {{ role() }}</span>
      </div>
      <p class="demo-token">
        Keyboard: arrows, Home/End, type a letter to jump, Enter to choose, Escape to close.
      </p>
    </section>

    <section class="demo-section" aria-labelledby="sizes">
      <div class="demo-section__head">
        <h2 id="sizes">Sizes</h2>
      </div>
      <div lang="uk" class="demo-panel demo-stack">
        @for (s of sizes; track s) {
          <div class="demo-control-row">
            <vd-select [size]="s" value="week" [aria-label]="'Період ' + s">
              <vd-option value="day">День</vd-option>
              <vd-option value="week">Тиждень</vd-option>
              <vd-option value="month">Місяць</vd-option>
            </vd-select>
            <button vdButton [size]="s">Застосувати</button>
          </div>
        }
      </div>
    </section>

    <section class="demo-section" aria-labelledby="combobox">
      <div class="demo-section__head">
        <p class="vd-eyebrow">vd-combobox · list autocomplete</p>
        <h2 id="combobox">Combobox</h2>
        <p>Type to filter: case- and accent-insensitive, every word must match («кам под»).</p>
      </div>
      <div lang="uk" class="demo-panel demo-form-grid">
        <vd-field label="Населений пункт" hint="Почніть вводити назву">
          <vd-combobox [(value)]="town" placeholder="Пошук міста" emptyText="Нічого не знайдено">
            @for (t of towns; track t) {
              <vd-option [value]="t">{{ t }}</vd-option>
            }
          </vd-combobox>
        </vd-field>
        <p class="demo-token">town: {{ town() }}</p>
      </div>
    </section>

    <section class="demo-section" aria-labelledby="remote">
      <div class="demo-section__head">
        <h2 id="remote">Remote search</h2>
        <p>
          Search 1,024 people. Type “error” to simulate a failed request, then change the query to
          retry.
        </p>
      </div>
      <div lang="uk" class="demo-panel demo-form-grid">
        <vd-field label="Учасник" hint="Введіть ім’я або прізвище">
          <vd-combobox
            remote
            value="Олена Коваль"
            selectedLabel="Олена Коваль"
            [loading]="loading()"
            [errorText]="errorText()"
            (queryChange)="search($event)"
            loadingText="Завантаження…"
            emptyText="Нікого не знайдено"
          >
            @for (name of matches(); track name) {
              <vd-option [value]="name">{{ name }}</vd-option>
            }
          </vd-combobox>
        </vd-field>
      </div>
    </section>

    <section class="demo-section" aria-labelledby="content">
      <div class="demo-section__head">
        <p class="vd-eyebrow">realistic content</p>
        <h2 id="content">Long labels, RTL</h2>
      </div>
      <div lang="uk" class="demo-grid" style="--demo-min: 18rem">
        <div class="demo-panel">
          <vd-field label="Тарифний план для робочого простору з кількома командами">
            <vd-select value="team" placeholder="Оберіть план">
              <vd-option value="free">Безкоштовний — до 3 учасників і 1 проєкту</vd-option>
              <vd-option value="team"
                >Команда — необмежені проєкти, пріоритетна підтримка та аналітика</vd-option
              >
              <vd-option value="enterprise">Корпоративний</vd-option>
            </vd-select>
          </vd-field>
        </div>
        <div class="demo-panel" dir="rtl" lang="ar">
          <vd-field label="المدينة">
            <vd-select placeholder="اختر مدينة">
              <vd-option value="1">القاهرة</vd-option>
              <vd-option value="2">دبي</vd-option>
              <vd-option value="3">الرياض</vd-option>
            </vd-select>
          </vd-field>
        </div>
      </div>
    </section>

    <section class="demo-section" aria-labelledby="objects" lang="uk">
      <div class="demo-section__head">
        <h2 id="objects">Вибір об’єкта</h2>
        <p>Обидва поля зберігають об’єкт і порівнюють міста за кодом.</p>
      </div>
      <div class="demo-panel demo-form-grid">
        <vd-field label="Офіс">
          <vd-select [(value)]="office" [compareWith]="sameCity">
            <vd-option [value]="null">Без офісу</vd-option>
            @for (city of cities; track city.value) {
              <vd-option [value]="city" [disabled]="city.disabled ?? false">{{
                city.label
              }}</vd-option>
            }
          </vd-select>
        </vd-field>
        <vd-field label="Пошук офісу">
          <vd-combobox [(value)]="office" [compareWith]="sameCity" emptyText="Міст не знайдено">
            <vd-option [value]="null">Без офісу</vd-option>
            @for (city of cities; track city.value) {
              <vd-option [value]="city" [disabled]="city.disabled ?? false">{{
                city.label
              }}</vd-option>
            }
          </vd-combobox>
        </vd-field>
      </div>
    </section>
    <section class="demo-section" aria-labelledby="branches" lang="uk">
      <div class="demo-section__head"><h2 id="branches">10 000 відділень</h2></div>
      <div class="demo-panel demo-form-grid">
        <vd-field label="Відділення"><vd-select [items]="branches" [value]="9001" /></vd-field>
        <vd-field label="Пошук відділення"
          ><vd-combobox [items]="branches" placeholder="Введіть номер"
        /></vd-field>
      </div>
    </section>
  `,
  styles: `
    .demo-form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
      gap: var(--vd-space-6);
      align-items: start;
    }
    .demo-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--vd-space-3);
    }
    .demo-stack {
      display: grid;
      gap: var(--vd-space-4);
    }
  `,
})
export default class SelectPage {
  readonly branches = Array.from({ length: 10_000 }, (_, i) => ({
    value: i + 1,
    label: `Відділення №${i + 1}`,
  }));
  protected readonly cities = [
    { value: 'kyiv', label: 'Київ' },
    { value: 'kharkiv', label: 'Харків' },
    { value: 'lviv', label: 'Львів' },
    { value: 'lutsk', label: 'Луцьк' },
    { value: 'odesa', label: 'Одеса' },
    { value: 'dnipro', label: 'Дніпро', disabled: true },
    { value: 'zaporizhzhia', label: 'Запоріжжя' },
    { value: 'vinnytsia', label: 'Вінниця' },
    { value: 'ivano', label: 'Івано-Франківськ' },
    { value: 'uzhhorod', label: 'Ужгород' },
    { value: 'chernivtsi', label: 'Чернівці' },
    { value: 'poltava', label: 'Полтава' },
  ];
  protected readonly office = signal<{ value: string; label: string } | null>({
    ...this.cities[0],
  });
  protected readonly sameCity = (a: { value: string }, b: { value: string }) => a.value === b.value;
  protected readonly towns = [
    'Біла Церква',
    'Бровари',
    'Житомир',
    'Кам’янець-Подільський',
    'Кременчук',
    'Кропивницький',
    'Мукачево',
    'Ніжин',
    'Рівне',
    'Суми',
    'Тернопіль',
    'Умань',
    'Хмельницький',
    'Черкаси',
    'Чернігів',
    'Ізмаїл',
    'Ірпінь',
    'Їжакевичі',
  ];
  protected readonly sizes = ['sm', 'md', 'lg'] as const;
  protected readonly city = new FormControl<string | null>(null, Validators.required);
  protected readonly cityValue = signal<string | null>(null);
  protected readonly role = signal<string | null>('member');
  protected readonly roles = [
    { value: 'owner', label: 'Власник', icon: 'check-circle' },
    { value: 'admin', label: 'Адміністратор', icon: 'shield' },
    { value: 'member', label: 'Учасник', icon: 'user' },
    { value: 'viewer', label: 'Спостерігач', icon: 'eye' },
  ] as const;
  protected readonly roleIcon = computed(
    () => this.roles.find((item) => item.value === this.role())?.icon ?? 'user',
  );
  protected readonly town = signal<string | null>(null);

  protected readonly matches = signal<string[]>([]);
  protected readonly loading = signal(false);
  protected readonly errorText = signal('');
  private request = 0;

  protected search(query: string): void {
    const request = ++this.request;
    this.loading.set(true);
    this.errorText.set('');
    const term = query.toLocaleLowerCase('uk');
    setTimeout(
      () => {
        if (request !== this.request) return;
        this.loading.set(false);
        if (term === 'error') {
          this.matches.set([]);
          this.errorText.set('Не вдалося завантажити список. Змініть запит.');
          return;
        }
        this.matches.set(
          people.filter((name) => name.toLocaleLowerCase('uk').includes(term)).slice(0, 10),
        );
      },
      term.length === 1 ? 1200 : 400,
    );
  }

  constructor() {
    this.city.valueChanges.subscribe((v) => this.cityValue.set(v));
  }

  protected readonly exampleSize = signal<'sm' | 'md' | 'lg'>('md');

  readonly workshopProperties = [
    workshopChoice('Field size', this.exampleSize, ['sm', 'md', 'lg']),
  ];
}
