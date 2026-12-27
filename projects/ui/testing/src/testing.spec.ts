import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { VdAlertDialog } from '@vadem/ui/alert-dialog';
import { VdButton } from '@vadem/ui/button';
import { VD_DIALOG, VdDialogRef, VdDialogs } from '@vadem/ui/dialog';
import { VdField } from '@vadem/ui/field';
import { VdInput } from '@vadem/ui/input';
import { provideVdLocale, vdLocaleEn, vdLocaleUk } from '@vadem/ui/locale';
import { VD_MENU } from '@vadem/ui/menu';
import { VdCombobox, VdMultiSelect, VdOption, VdSelect } from '@vadem/ui/select';
import { VD_TABLE, VdSort, vdSortRows } from '@vadem/ui/table';
import { VD_TABS } from '@vadem/ui/tabs';
import { VdToaster, VdToasterOutlet } from '@vadem/ui/toast';
import { vdInstallDomStubs, vdTesting } from './public-api';

describe('vdInstallDomStubs', () => {
  it('installs missing Popover and dialog stand-ins and restores previous state', () => {
    // A document of its own: other specs in the same worker leave popover fakes on the shared one.
    const frame = document.createElement('iframe');
    document.body.append(frame);
    const doc = frame.contentDocument!;
    const view = frame.contentWindow as Window & typeof globalThis;
    const hadShowPopover = 'showPopover' in view.HTMLElement.prototype;
    const hadTogglePopover = 'togglePopover' in view.HTMLElement.prototype;
    const hadShowModal = 'showModal' in view.HTMLDialogElement.prototype;
    const hadClose = 'close' in view.HTMLDialogElement.prototype;
    const originalMatches = view.Element.prototype.matches;

    const restore = vdInstallDomStubs(doc);
    try {
      const pop = doc.createElement('div');
      pop.setAttribute('popover', 'auto');
      doc.body.append(pop);

      const events: string[] = [];
      pop.addEventListener('beforetoggle', (event) => {
        const toggle = event as ToggleEvent;
        events.push(`before:${toggle.oldState}->${toggle.newState}`);
      });
      pop.addEventListener('toggle', (event) => {
        const toggle = event as ToggleEvent;
        events.push(`toggle:${toggle.oldState}->${toggle.newState}`);
      });

      expect(pop.matches(':popover-open')).toBe(false);
      pop.showPopover();
      expect(pop.matches(':popover-open')).toBe(true);
      pop.showPopover();
      expect(events).toEqual(['before:closed->open', 'toggle:closed->open']);

      expect(pop.togglePopover()).toBe(false);
      expect(pop.matches(':popover-open')).toBe(false);
      expect(pop.togglePopover({ force: true })).toBe(true);
      expect(pop.togglePopover(false)).toBe(false);

      const block = (event: Event) => event.preventDefault();
      pop.addEventListener('beforetoggle', block);
      pop.showPopover();
      expect(pop.matches(':popover-open')).toBe(false);
      pop.removeEventListener('beforetoggle', block);

      const dialog = doc.createElement('dialog');
      doc.body.append(dialog);
      let closeCount = 0;
      dialog.addEventListener('close', () => closeCount++);

      expect(dialog.hasAttribute('open')).toBe(false);
      dialog.close('ignored');
      expect(closeCount).toBe(0);

      dialog.showModal();
      expect(dialog.hasAttribute('open')).toBe(true);
      dialog.close('ok');
      expect(dialog.hasAttribute('open')).toBe(false);
      expect(dialog.returnValue).toBe('ok');
      expect(closeCount).toBe(1);

      dialog.show();
      expect(dialog.hasAttribute('open')).toBe(true);
      dialog.close();
      expect(dialog.hasAttribute('open')).toBe(false);
      expect(dialog.returnValue).toBe('ok');
      expect(closeCount).toBe(2);

      // Second install does nothing because stubs are already present.
      const restoreSecond = vdInstallDomStubs(doc);
      restoreSecond();
      expect(typeof view.HTMLElement.prototype.showPopover).toBe('function');
      expect(typeof view.HTMLDialogElement.prototype.showModal).toBe('function');

      pop.remove();
      dialog.remove();
    } finally {
      restore();
      restore();
      frame.remove();
    }

    expect('showPopover' in view.HTMLElement.prototype).toBe(hadShowPopover);
    expect('togglePopover' in view.HTMLElement.prototype).toBe(hadTogglePopover);
    expect('showModal' in view.HTMLDialogElement.prototype).toBe(hadShowModal);
    expect('close' in view.HTMLDialogElement.prototype).toBe(hadClose);
    expect(view.Element.prototype.matches).toBe(originalMatches);
  });
});

@Component({
  imports: [
    ReactiveFormsModule,
    VdField,
    VdInput,
    VdSelect,
    VdCombobox,
    VdMultiSelect,
    VdOption,
    VD_MENU,
    VD_TABS,
    VD_TABLE,
    VD_DIALOG,
    VdButton,
    VdAlertDialog,
    VdToasterOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main>
      <vd-field label="Електронна пошта" hint="Для сповіщень" error="Вкажіть коректну адресу">
        <input
          vdInput
          type="email"
          [formControl]="email"
          (focus)="events.push('focus')"
          (input)="events.push('input')"
          (change)="events.push('change')"
          (blur)="events.push('blur')"
        />
      </vd-field>

      <vd-field label="Коментар">
        <textarea vdInput [formControl]="note"></textarea>
      </vd-field>

      <vd-field label="Місто" error="Оберіть місто">
        <vd-select [formControl]="city" placeholder="Оберіть місто">
          <vd-option value="kyiv">Київ</vd-option>
          <vd-option value="lviv" disabled>Львів</vd-option>
          <vd-option value="odesa">Одеса</vd-option>
        </vd-select>
      </vd-field>

      <vd-field label="Країна">
        <vd-combobox [(value)]="country" placeholder="Пошук країни">
          <vd-option value="ua">Україна</vd-option>
          <vd-option value="pl">Польща</vd-option>
          <vd-option value="de" disabled>Німеччина</vd-option>
        </vd-combobox>
      </vd-field>

      <vd-field label="Регіони доставки" error="Оберіть регіон">
        <vd-multi-select [formControl]="regions" placeholder="Пошук">
          <vd-option value="west">Захід</vd-option>
          <vd-option value="center" disabled>Центр</vd-option>
          <vd-option value="south">Південь</vd-option>
          <vd-option value="north">Північ</vd-option>
        </vd-multi-select>
      </vd-field>

      <button vdButton [vdMenuTrigger]="actionsMenu" [disabled]="menuDisabled()">Дії</button>
      <div vdMenu #actionsMenu="vdMenu">
        <button vdMenuItem (click)="lastAction.set('edit')">Редагувати<kbd>E</kbd></button>
        <button vdMenuItem [disabled]="true" (click)="lastAction.set('archive')">Архівувати</button>
        <button vdMenuItem [vdSubmenuTrigger]="exportMenu">Експорт</button>
        <div vdMenu #exportMenu="vdMenu">
          <button vdMenuItem (click)="lastAction.set('pdf')">PDF</button>
          <button vdMenuItem [vdSubmenuTrigger]="tableExport">Таблиця</button>
          <div vdMenu #tableExport="vdMenu">
            <button vdMenuItem (click)="lastAction.set('csv')">CSV</button>
            <button vdMenuItem [disabled]="true" (click)="lastAction.set('xls')">XLS</button>
          </div>
        </div>
        <button vdMenuItemCheckbox [(checked)]="notify">Сповіщення</button>
        <div vdMenuRadioGroup label="Формат" [(value)]="format">
          <button vdMenuItemRadio value="compact">Компактний</button>
          <button vdMenuItemRadio value="full">Повний</button>
        </div>
      </div>

      <vd-tabs [(value)]="tab" [activation]="tabActivation()">
        <div vdTabList aria-label="Розділи">
          <button vdTab value="general">Загальне</button>
          <button vdTab value="billing" disabled>Оплата</button>
          <button vdTab value="security">Безпека</button>
        </div>
        <div vdTabPanel value="general">Вміст загального розділу</div>
        <div vdTabPanel value="billing">Вміст оплати</div>
        <div vdTabPanel value="security">Вміст безпеки</div>
      </vd-tabs>

      <div vdTableScroll aria-label="Файли">
        <table vdTable [(sort)]="sort">
          <thead>
            <tr>
              <th scope="col" vdSortHeader="name">Назва</th>
              <th scope="col" vdSortHeader="size">Розмір</th>
              <th scope="col">Тип</th>
            </tr>
          </thead>
          <tbody>
            @for (row of sortedFiles(); track row.name) {
              <tr>
                <td>{{ row.name }}</td>
                <td>{{ row.size }}</td>
                <td>{{ row.type }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <dialog vdDialog [(open)]="dialogOpen" [dismissible]="dialogDismissible()">
        <header vdDialogHeader>
          <h2 vdDialogTitle>Редагування проєкту</h2>
          <p vdDialogDescription>Оновіть назву проєкту перед збереженням.</p>
        </header>
        <div vdDialogBody>
          <vd-field label="Назва проєкту">
            <input vdInput [formControl]="projectName" />
          </vd-field>
        </div>
        <footer vdDialogFooter>
          <button vdButton vdDialogClose="cancel">Скасувати</button>
          <button vdButton variant="primary" (click)="saveDialog()">Зберегти</button>
        </footer>
      </dialog>

      <vd-alert-dialog
        [(open)]="alertOpen"
        title="Видалити запис?"
        description="Відновлення буде неможливим."
        [action]="confirmDelete"
        (confirmed)="alertResult.set('confirmed')"
        (canceled)="alertResult.set('canceled')"
      />
    </main>

    <vd-toaster />
  `,
})
class UkrainianScreenHost {
  readonly email = new FormControl('', [Validators.required, Validators.email]);
  readonly note = new FormControl('Початкова нотатка');
  readonly city = new FormControl<string | null>(null, Validators.required);
  readonly country = signal<string | null>(null);
  readonly regions = new FormControl<string[]>([], Validators.required);
  readonly menuDisabled = signal(false);
  readonly lastAction = signal('');
  readonly notify = signal(false);
  readonly format = signal<string | null>(null);
  readonly tab = signal<string | undefined>('general');
  readonly tabActivation = signal<'automatic' | 'manual'>('automatic');
  readonly sort = signal<VdSort | null>(null);
  readonly files = signal([
    { name: 'Звіт.pdf', size: 20, type: 'PDF' },
    { name: 'Акт.pdf', size: 10, type: 'PDF' },
    { name: 'Бюджет.csv', size: 30, type: 'CSV' },
  ]);
  readonly sortedFiles = computed(() => vdSortRows(this.files(), this.sort(), { locale: 'uk' }));
  readonly dialogOpen = signal(false);
  readonly dialogDismissible = signal(true);
  readonly projectName = new FormControl('');
  readonly savedProject = signal('');
  readonly alertOpen = signal(false);
  readonly alertResult = signal('');
  readonly events: string[] = [];
  readonly toaster = inject(VdToaster);

  readonly confirmDelete = () => {
    this.alertResult.set('deleted');
  };

  saveDialog(): void {
    this.savedProject.set(this.projectName.value ?? '');
    this.dialogOpen.set(false);
  }
}

@Component({
  imports: [VD_DIALOG, VdButton, VdField, VdInput, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header vdDialogHeader>
      <h2 vdDialogTitle>{{ heading() }}</h2>
      <p vdDialogDescription>Enter the release tag to publish.</p>
    </header>
    <div vdDialogBody>
      <vd-field label="Release tag">
        <input vdInput [formControl]="tag" />
      </vd-field>
    </div>
    <footer vdDialogFooter>
      <button vdButton vdDialogClose="cancel">Cancel</button>
      <button vdButton variant="primary" (click)="ref.close(tag.value ?? '')">Publish</button>
    </footer>
  `,
})
class RemoteDialogContent {
  readonly heading = input('Publish release');
  readonly ref = inject<VdDialogRef<string>>(VdDialogRef);
  readonly tag = new FormControl('');
}

@Component({
  imports: [
    ReactiveFormsModule,
    VdField,
    VdInput,
    VdSelect,
    VdCombobox,
    VdMultiSelect,
    VdOption,
    VD_MENU,
    VD_TABS,
    VD_TABLE,
    VdButton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section>
      <vd-field label="Email" hint="Work address" error="Required">
        <input vdInput [formControl]="email" />
      </vd-field>

      <vd-select aria-label="Status" [(value)]="status" placeholder="Pick status">
        <vd-option value="open">Open</vd-option>
        <vd-option value="closed">Closed</vd-option>
      </vd-select>

      <vd-select aria-label="Item status" [(value)]="otherStatus" placeholder="Pick">
        <vd-option value="a">Alpha</vd-option>
        <vd-option value="b">Alpha</vd-option>
      </vd-select>

      <vd-combobox aria-label="Owner" [(value)]="owner">
        <vd-option value="ada">Ada Lovelace</vd-option>
        <vd-option value="grace">Grace Hopper</vd-option>
      </vd-combobox>

      <vd-multi-select aria-label="Tags" [(value)]="tags">
        <vd-option value="ui">UI</vd-option>
        <vd-option value="a11y">A11y</vd-option>
      </vd-multi-select>

      <button vdButton [vdMenuTrigger]="enMenu">Options</button>
      <div vdMenu #enMenu="vdMenu">
        <button vdMenuItem (click)="picked.set('copy')">Copy</button>
        <button vdMenuItem (click)="picked.set('copy2')">Copy</button>
      </div>

      <vd-tabs [(value)]="tab">
        <div vdTabList aria-label="Settings">
          <button vdTab value="profile">Profile</button>
          <button vdTab value="tokens">Tokens</button>
        </div>
        <div vdTabPanel value="profile">Profile panel</div>
        <div vdTabPanel value="tokens">Tokens panel</div>
      </vd-tabs>

      <table vdTable [(sort)]="sort">
        <caption>
          Deployments
        </caption>
        <thead>
          <tr>
            <th scope="col" vdSortHeader="env">Environment</th>
            <th scope="col">Commit</th>
          </tr>
        </thead>
        <tbody>
          @for (row of sortedRows(); track row.env) {
            <tr>
              <td>{{ row.env }}</td>
              <td>{{ row.commit }}</td>
            </tr>
          }
        </tbody>
      </table>
    </section>
  `,
})
class EnglishScreenHost {
  readonly email = new FormControl('', Validators.required);
  readonly status = signal<string | null>(null);
  readonly otherStatus = signal<string | null>(null);
  readonly owner = signal<string | null>(null);
  readonly tags = signal<string[]>([]);
  readonly picked = signal('');
  readonly tab = signal<string | undefined>('profile');
  readonly sort = signal<VdSort | null>(null);
  readonly rows = signal([
    { env: 'Staging', commit: 'b2' },
    { env: 'Production', commit: 'a1' },
  ]);
  readonly sortedRows = computed(() => vdSortRows(this.rows(), this.sort()));
}

describe('vdTesting (Ukrainian screen)', () => {
  let restoreStubs: () => void;

  beforeAll(() => {
    restoreStubs = vdInstallDomStubs(document);
  });

  afterAll(() => {
    restoreStubs();
  });

  afterEach(() => {
    TestBed.inject(VdToaster).store.dismissAll();
    document.body.replaceChildren();
  });

  async function setup() {
    TestBed.configureTestingModule({ providers: [provideVdLocale(vdLocaleUk)] });
    const fixture = TestBed.createComponent(UkrainianScreenHost);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const ui = vdTesting(fixture.nativeElement, {
      settle: async () => {
        fixture.detectChanges();
        await fixture.whenStable();
      },
    });
    return { fixture, host: fixture.componentInstance, ui };
  }

  it('drives native fields: value, fill, hint, errors, invalid, disabled', async () => {
    const { host, ui, fixture } = await setup();
    const email = ui.field('Електронна пошта');

    expect(email.value()).toBe('');
    expect(email.hint()).toBe('Для сповіщень');
    expect(email.errors()).toBe('');
    expect(email.invalid()).toBe(false);
    expect(email.disabled()).toBe(false);

    await email.fill('not-an-email');
    expect(host.email.value).toBe('not-an-email');
    expect(host.events).toEqual(['focus', 'input', 'change', 'blur']);
    expect(email.value()).toBe('not-an-email');
    expect(email.invalid()).toBe(true);
    expect(email.errors()).toBe('Вкажіть коректну адресу');
    expect(email.hint()).toBe('');

    await email.fill('user@vadem.ua');
    expect(host.email.value).toBe('user@vadem.ua');
    expect(email.invalid()).toBe(false);
    expect(email.errors()).toBe('');
    expect(email.hint()).toBe('Для сповіщень');

    const note = ui.field('Коментар');
    expect(note.value()).toBe('Початкова нотатка');
    await note.fill('Оновлено');
    expect(host.note.value).toBe('Оновлено');

    host.email.disable();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(email.disabled()).toBe(true);
    await expect(email.fill('blocked@vadem.ua')).rejects.toThrow(/disabled/i);
  });

  it('drives VdSelect and VdCombobox including placeholder, disabled options and validation', async () => {
    const { host, ui, fixture } = await setup();
    const city = ui.select('Місто');

    expect(city.value()).toBe('');
    expect(city.disabled()).toBe(false);
    expect(city.invalid()).toBe(false);
    expect(await city.options()).toEqual(['Київ', 'Львів', 'Одеса']);

    await expect(city.choose('Львів')).rejects.toThrow(/disabled/i);
    expect(host.city.value).toBeNull();

    await city.choose('Одеса');
    expect(host.city.value).toBe('odesa');
    expect(city.value()).toBe('Одеса');

    host.city.setValue(null);
    host.city.markAsTouched();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(city.invalid()).toBe(true);
    expect(city.value()).toBe('');

    host.city.disable();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(city.disabled()).toBe(true);
    await expect(city.choose('Київ')).rejects.toThrow(/disabled/i);
    await expect(city.options()).rejects.toThrow(/disabled/i);

    const country = ui.select('Країна');
    expect(country.value()).toBe('');
    expect(await country.options()).toEqual(['Україна', 'Польща', 'Німеччина']);
    await expect(country.choose('Німеччина')).rejects.toThrow(/disabled/i);
    await country.choose(/^Поль/);
    expect(host.country()).toBe('pl');
    expect(country.value()).toBe('Польща');
  });

  it('drives VdMultiSelect: values, options, toggle on/off, disabled and invalid', async () => {
    const { host, ui, fixture } = await setup();
    const regions = ui.multiSelect('Регіони доставки');

    expect(regions.values()).toEqual([]);
    expect(regions.disabled()).toBe(false);
    expect(regions.invalid()).toBe(false);
    expect(await regions.options()).toEqual(['Захід', 'Центр', 'Південь', 'Північ']);

    await expect(regions.toggle('Центр')).rejects.toThrow(/disabled/i);
    expect(host.regions.value).toEqual([]);
    expect(fixture.nativeElement.querySelector('[aria-expanded="true"]')).toBeNull();

    await regions.toggle('Південь');
    await regions.toggle('Захід');
    expect(host.regions.value).toEqual(['south', 'west']);
    expect(fixture.nativeElement.querySelector('[aria-expanded="true"]')).toBeNull();
    expect(regions.values()).toEqual(['Південь', 'Захід']);

    await regions.toggle('Південь');
    expect(host.regions.value).toEqual(['west']);
    expect(regions.values()).toEqual(['Захід']);

    await regions.toggle('Захід');
    host.regions.markAsTouched();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(regions.invalid()).toBe(true);

    host.regions.disable();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(regions.disabled()).toBe(true);
    await expect(regions.toggle('Північ')).rejects.toThrow(/disabled/i);
  });

  it('drives VdMenu including nested submenus, disabled items, checkbox and radio items', async () => {
    const { host, ui, fixture } = await setup();
    const menu = ui.menu('Дії');

    expect(await menu.items()).toEqual([
      'Редагувати E',
      'Архівувати',
      'Експорт',
      'Сповіщення',
      'Компактний',
      'Повний',
    ]);

    await expect(menu.choose('Архівувати')).rejects.toThrow(/disabled/i);
    expect(host.lastAction()).toBe('');

    await menu.choose(/^Редагувати/);
    expect(host.lastAction()).toBe('edit');

    await menu.choose('Експорт', 'Таблиця', 'CSV');
    expect(host.lastAction()).toBe('csv');

    await expect(menu.choose('Експорт', 'Таблиця', 'XLS')).rejects.toThrow(/disabled/i);
    expect(host.lastAction()).toBe('csv');

    await menu.choose('Сповіщення');
    expect(host.notify()).toBe(true);

    await menu.choose('Повний');
    expect(host.format()).toBe('full');

    host.menuDisabled.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    await expect(menu.items()).rejects.toThrow(/disabled/i);
  });

  it('drives VdTabs in automatic and manual modes and rejects disabled tabs', async () => {
    const { host, ui, fixture } = await setup();
    const tabs = ui.tabs('Розділи');

    expect(tabs.selected()).toBe('Загальне');
    expect(tabs.list()).toEqual(['Загальне', 'Оплата', 'Безпека']);

    await expect(tabs.select('Оплата')).rejects.toThrow(/disabled/i);
    expect(host.tab()).toBe('general');

    await tabs.select('Безпека');
    expect(host.tab()).toBe('security');
    expect(tabs.selected()).toBe('Безпека');

    host.tabActivation.set('manual');
    fixture.detectChanges();
    await fixture.whenStable();
    await tabs.select('Загальне');
    expect(host.tab()).toBe('general');
    expect(tabs.selected()).toBe('Загальне');
  });

  it('drives VdTable: columns, rows, sorting and unsortable columns', async () => {
    const { host, ui } = await setup();
    const table = ui.table('Файли');

    expect(table.columns()).toEqual(['Назва', 'Розмір', 'Тип']);
    expect(table.rows()).toEqual([
      ['Звіт.pdf', '20', 'PDF'],
      ['Акт.pdf', '10', 'PDF'],
      ['Бюджет.csv', '30', 'CSV'],
    ]);

    await table.sort('Назва');
    expect(host.sort()).toEqual({ key: 'name', direction: 'ascending' });
    expect(table.rows().map((r) => r[0])).toEqual(['Акт.pdf', 'Бюджет.csv', 'Звіт.pdf']);

    await table.sort('Назва');
    expect(host.sort()).toEqual({ key: 'name', direction: 'descending' });
    expect(table.rows().map((r) => r[0])).toEqual(['Звіт.pdf', 'Бюджет.csv', 'Акт.pdf']);

    await table.sort('Розмір');
    expect(host.sort()).toEqual({ key: 'size', direction: 'ascending' });
    expect(table.rows().map((r) => r[1])).toEqual(['10', '20', '30']);

    await expect(table.sort('Тип')).rejects.toThrow(/not sortable/i);
  });

  it('drives declarative VdDialog, VdAlertDialog and within() scoping', async () => {
    const { host, ui, fixture } = await setup();
    expect(() => ui.dialog()).toThrow(/No dialog found/);

    host.dialogOpen.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    const dialog = ui.dialog('Редагування проєкту');
    expect(dialog.element.tagName).toBe('DIALOG');
    expect(dialog.text()).toContain('Редагування проєкту');
    expect(dialog.text()).toContain('Оновіть назву проєкту перед збереженням.');

    await dialog.within().field('Назва проєкту').fill('Vadem 1.5');
    await dialog.click('Зберегти');
    expect(host.savedProject()).toBe('Vadem 1.5');
    expect(host.dialogOpen()).toBe(false);

    host.dialogOpen.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    await ui.dialog().close();
    expect(host.dialogOpen()).toBe(false);

    host.dialogDismissible.set(false);
    host.dialogOpen.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    await ui.dialog().close();
    expect(host.dialogOpen()).toBe(true);
    await ui.dialog().click('Скасувати');
    expect(host.dialogOpen()).toBe(false);

    host.alertOpen.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    const alert = ui.dialog('Видалити запис?');
    expect(alert.text()).toContain('Відновлення буде неможливим.');
    await alert.close();
    expect(host.alertOpen()).toBe(false);
    expect(host.alertResult()).toBe('canceled');

    host.alertOpen.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    await ui.dialog('Видалити запис?').click('Підтвердити');
    expect(host.alertOpen()).toBe(false);
    expect(host.alertResult()).toBe('confirmed');
  });

  it('drives programmatic VdDialogs.open() attached to document.body outside root', async () => {
    const { ui, fixture } = await setup();
    const dialogs = TestBed.inject(VdDialogs);

    const ref = dialogs.open<RemoteDialogContent, string>(RemoteDialogContent, {
      inputs: { heading: 'Публікація релізу' },
    });
    TestBed.tick();
    fixture.detectChanges();
    await fixture.whenStable();

    const remote = ui.dialog('Публікація релізу');
    expect(fixture.nativeElement.contains(remote.element)).toBe(false);
    expect(remote.text()).toContain('Enter the release tag to publish.');

    await remote.within().field('Release tag').fill('v1.5.0');
    await remote.click('Publish');
    expect(await ref.result).toBe('v1.5.0');

    const dismissed = dialogs.open<RemoteDialogContent, string>(RemoteDialogContent, {
      inputs: { heading: 'Другий діалог' },
    });
    TestBed.tick();
    await ui.dialog('Другий діалог').close();
    expect(await dismissed.result).toBeUndefined();
  });

  it('reads visible toasts oldest first across the whole document', async () => {
    const { host, fixture } = await setup();
    const main = (fixture.nativeElement as HTMLElement).querySelector('main')!;
    const scoped = vdTesting(main, { settle: () => fixture.whenStable() });

    expect(scoped.toasts()).toEqual([]);

    const firstId = host.toaster.success('Зміни збережено', 'Профіль оновлено');
    host.toaster.error('Помилка мережі');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(scoped.toasts()).toEqual(['Зміни збережено Профіль оновлено', 'Помилка мережі']);

    host.toaster.dismiss(firstId);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(scoped.toasts()).toEqual(['Помилка мережі']);
  });
});

describe('vdTesting (English screen, error diagnostics and default settle)', () => {
  let restoreStubs: () => void;

  beforeAll(() => {
    restoreStubs = vdInstallDomStubs(document);
  });

  afterAll(() => {
    restoreStubs();
  });

  afterEach(() => {
    document.body.replaceChildren();
  });

  async function setup() {
    TestBed.configureTestingModule({ providers: [provideVdLocale(vdLocaleEn)] });
    const fixture = TestBed.createComponent(EnglishScreenHost);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const ui = vdTesting(fixture.nativeElement, {
      settle: async () => {
        fixture.detectChanges();
        await fixture.whenStable();
      },
    });
    return { fixture, host: fixture.componentInstance, ui };
  }

  it('works with English locale and whitespace normalization', async () => {
    const { host, ui } = await setup();

    await ui.field('  Email  ').fill('ada@vadem.dev');
    expect(host.email.value).toBe('ada@vadem.dev');

    await ui.select('Status').choose('Open');
    expect(host.status()).toBe('open');

    await ui.select('Owner').choose('Grace Hopper');
    expect(host.owner()).toBe('grace');

    await ui.multiSelect('Tags').toggle('A11y');
    expect(host.tags()).toEqual(['a11y']);

    await ui.tabs('Settings').select('Tokens');
    expect(host.tab()).toBe('tokens');

    const table = ui.table();
    expect(table.columns()).toEqual(['Environment', 'Commit']);
    await table.sort('Environment');
    expect(host.sort()).toEqual({ key: 'env', direction: 'ascending' });
    expect(table.rows()).toEqual([
      ['Production', 'a1'],
      ['Staging', 'b2'],
    ]);
  });

  it('throws descriptive errors with candidate names on zero or multiple matches', async () => {
    const { ui } = await setup();

    expect(() => ui.select('Missing')).toThrow(
      /No select matching "Missing" found\. Candidates: \["Status", "Item status", "Owner"\]/,
    );
    expect(() => ui.select(/status/i)).toThrow(
      /Multiple selects matching \/status\/i found \(2\)\. Candidates: \["Status", "Item status", "Owner"\]/,
    );
    await expect(ui.select('Item status').choose('Alpha')).rejects.toThrow(
      /Multiple options matching "Alpha" found \(2\)\. Candidates: \["Alpha", "Alpha"\]/,
    );
    await expect(ui.menu('Options').choose('Copy')).rejects.toThrow(
      /Multiple menu items matching "Copy" found \(2\)\. Candidates: \["Copy", "Copy"\]/,
    );
    expect(() => ui.field('Unknown')).toThrow(
      /No field matching "Unknown" found\. Candidates: \["Email"\]/,
    );
    expect(() => ui.tabs('Missing')).toThrow(
      /No tablist matching "Missing" found\. Candidates: \["Settings"\]/,
    );
    expect(() => ui.table('Other')).toThrow(
      /No table matching "Other" found\. Candidates: \["Deployments"\]/,
    );
  });

  it('uses a macrotask default settle when options are omitted', async () => {
    const { host, fixture } = await setup();
    const ui = vdTesting(fixture.nativeElement);
    await ui.tabs('Settings').select('Tokens');
    fixture.detectChanges();
    expect(host.tab()).toBe('tokens');
    expect(ui.tabs('Settings').selected()).toBe('Tokens');
  });
});
