import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { VdField } from '@vadem/ui/field';
import { provideVdLocale, vdLocaleUk } from '@vadem/ui/locale';
import { VdMultiSelect, VdOption } from '@vadem/ui/select';
import { installFakePopover } from '../../test-utils/fake-popover';

@Component({
  imports: [ReactiveFormsModule, VdField, VdMultiSelect, VdOption],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <vd-field label="Міста" error="Оберіть міста" hint="Міста доставки">
      <vd-multi-select [formControl]="cities" emptyText="Нічого не знайдено">
        @for (option of options(); track option.value) {
          <vd-option [value]="option.value" [label]="option.label" [disabled]="option.disabled">{{
            option.label
          }}</vd-option>
        }
      </vd-multi-select>
    </vd-field>
    <vd-multi-select [(value)]="teams" aria-label="Команди">
      <vd-option value="design">Дизайн</vd-option>
      <vd-option value="support">Підтримка</vd-option>
    </vd-multi-select>
  `,
})
class Host {
  readonly cities = new FormControl<string[]>([], Validators.required);
  readonly teams = signal(['design']);
  readonly options = signal([
    { value: 'kyiv', label: 'Київ', disabled: false },
    { value: 'dnipro', label: 'Дніпро', disabled: true },
    { value: 'lviv', label: 'Львів', disabled: false },
    { value: 'kamianets', label: 'Кам’янець-Подільський', disabled: false },
  ]);
}

describe('VdMultiSelect', () => {
  beforeAll(installFakePopover);
  afterEach(() => document.body.replaceChildren());

  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    document.body.appendChild(root);
    const input = root.querySelector<HTMLInputElement>('input')!;
    const list = root.querySelector<HTMLElement>('[role=listbox]')!;
    const key = (key: string, extra: KeyboardEventInit = {}) => {
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra }),
      );
      fixture.detectChanges();
    };
    const filter = (query: string) => {
      input.value = query;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    return { fixture, host: fixture.componentInstance, root, input, list, key, filter };
  }

  it('wires the label, descriptions and multiple-selection semantics', () => {
    const { root, input, list } = setup();
    expect(root.querySelector('label')!.htmlFor).toBe(input.id);
    expect(list.getAttribute('aria-multiselectable')).toBe('true');
    expect(input.getAttribute('aria-describedby')!.split(' ')).toHaveLength(2);
    expect(root.querySelectorAll('input')[1].getAttribute('aria-label')).toBe('Команди');
  });

  it('toggles without closing, preserves focus, and skips disabled options', () => {
    const { input, list, key, host } = setup();
    input.focus();
    key('ArrowDown');
    key('Enter');
    key('ArrowDown');
    key('Enter');
    expect(host.cities.value).toEqual(['kyiv', 'lviv']);
    expect(list.matches(':popover-open')).toBe(true);
    expect(document.activeElement).toBe(input);
    key('Enter');
    expect(host.cities.value).toEqual(['kyiv']);
    key('Tab');
    expect(host.cities.value).toEqual(['kyiv']);
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('filters Ukrainian apostrophes, clears on Escape, and retains selection', () => {
    const { key, filter, host, root, input } = setup();
    filter("кам'ян под");
    const visible = Array.from(root.querySelectorAll<HTMLElement>('vd-field vd-option')).filter(
      (option) => !option.hidden,
    );
    expect(visible).toHaveLength(1);
    key('Enter');
    filter('zzz');
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
    expect(root.querySelector('.vd-listbox__empty')!.textContent).toContain('Нічого');
    key('Escape');
    expect(input.value).toBe('');
    expect(host.cities.value).toEqual(['kamianets']);
  });

  it('does not commit an IME Enter or an unavailable option', () => {
    const { key, filter, host, root, fixture } = setup();
    filter('ки');
    key('Enter', { isComposing: true });
    expect(host.cities.value).toEqual([]);
    root.querySelectorAll<HTMLElement>('vd-option')[1].click();
    fixture.detectChanges();
    expect(host.cities.value).toEqual([]);
  });

  it('normalizes form writes, preserves unknown values, and resets to an empty array', () => {
    const { host, fixture, root } = setup();
    host.cities.setValue(['kyiv', 'kyiv', 'unknown']);
    fixture.detectChanges();
    expect(root.querySelectorAll('vd-field .vd-multi-select__chip')).toHaveLength(2);
    expect(root.textContent).toContain('unknown');
    host.cities.reset();
    fixture.detectChanges();
    expect(root.querySelectorAll('vd-field .vd-multi-select__chip')).toHaveLength(0);
  });

  it('removes with Backspace, locks disabled selections, and updates a two-way model', () => {
    const { host, fixture, key, root } = setup();
    host.cities.setValue(['kyiv', 'dnipro']);
    fixture.detectChanges();
    key('Backspace');
    expect(host.cities.value).toEqual(['kyiv', 'dnipro']);
    host.cities.setValue(['kyiv', 'lviv']);
    fixture.detectChanges();
    key('Backspace');
    expect(host.cities.value).toEqual(['kyiv']);
    root.querySelectorAll<HTMLButtonElement>('.vd-multi-select__remove')[1].click();
    fixture.detectChanges();
    expect(host.teams()).toEqual([]);
  });

  it('shows required errors after leaving the whole control and closes on form disable', async () => {
    const { host, fixture, input, root, key } = setup();
    input.focus();
    input.blur();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.cities.touched).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(root.querySelector('.vd-field__error')!.textContent).toContain('Оберіть міста');
    key('ArrowDown');
    host.cities.disable();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('repairs the active descendant when a dynamic option is removed', async () => {
    const { host, fixture, input, key, root } = setup();
    key('ArrowDown');
    host.options.update((options) => options.filter((option) => option.value !== 'kyiv'));
    fixture.detectChanges();
    await fixture.whenStable();
    const active = root.querySelector('#' + input.getAttribute('aria-activedescendant'));
    expect(active?.textContent).toContain('Львів');
  });
});

@Component({
  imports: [VdMultiSelect, VdOption, ReactiveFormsModule],
  template: `
    <vd-multi-select
      [formControl]="values"
      [remote]="remote()"
      [loading]="loading()"
      [errorText]="error()"
      loadingText="Wait"
      [selectAll]="all()"
      [maxSelected]="limit()"
      [creatable]="creatable()"
      (create)="created.push($event)"
      (queryChange)="queries.push($event)"
    >
      @for (name of names(); track name) {
        <vd-option [value]="name" [disabled]="name === 'Alex'">{{ name }}</vd-option>
      }
    </vd-multi-select>
  `,
})
class Features {
  readonly values = new FormControl<string[]>([]);
  readonly remote = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly all = signal(true);
  readonly limit = signal<number | undefined>(undefined);
  readonly creatable = signal(true);
  readonly names = signal(['Alice', 'Alex', 'Alan', 'Bob']);
  readonly created: string[] = [];
  readonly queries: string[] = [];
}

describe('multi-select actions and search', () => {
  beforeAll(installFakePopover);
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  function setup() {
    const fixture = TestBed.createComponent(Features);
    const host = fixture.componentInstance;
    const render = () => fixture.detectChanges();
    render();
    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector('input')!;
    const list = root.querySelector<HTMLElement>('[role=listbox]')!;
    const rows = () =>
      Array.from(list.querySelectorAll<HTMLElement>('[role=option]:not([hidden])'));
    const active = () =>
      rows().find((row) => row.id === input.getAttribute('aria-activedescendant'));
    const key = (key: string) => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key }));
      render();
    };
    const type = (text: string, isComposing = false) => {
      input.value = text;
      input.dispatchEvent(new InputEvent('input', { isComposing }));
      render();
    };
    return { fixture, host, render, root, input, list, rows, active, key, type };
  }

  it('localizes both actions and announces the limit alongside the selected count', () => {
    TestBed.configureTestingModule({ providers: [provideVdLocale(vdLocaleUk)] });
    const { host, rows, root, type, key, render } = setup();
    host.limit.set(2);
    render();
    type('Al');
    expect(rows()[0].textContent).toContain('Вибрати всі');
    expect(rows().at(-1)?.textContent).toContain('Додати «Al»');
    key('ArrowUp');
    key('Enter');
    expect(root.querySelector('[role=status]')?.textContent).toContain(
      'Обрано: 2. Досягнуто ліміту: 2 варіанти',
    );
  });

  it('uses the supplied action and limit labels', () => {
    const fixture = TestBed.createComponent(VdMultiSelect);
    const control = fixture.componentRef;
    control.setInput('creatable', true);
    control.setInput('createLabel', (text: string) => 'New ' + text);
    control.setInput('limitLabel', (count: number) => 'Maximum ' + count);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector('input')!;
    input.value = 'Example';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(root.querySelector('[role=option]')?.textContent).toContain('New Example');
    control.setInput('maxSelected', 0);
    fixture.detectChanges();
    expect(root.querySelector('[role=option]')).toBeNull();
    expect(root.querySelector('[role=status]')?.textContent).toContain('Maximum 0');
  });

  it('navigates the first and last rows, toggling only filtered enabled values', () => {
    const { host, rows, key, active, type, render } = setup();
    host.values.setValue(['Alex', 'Bob']);
    type('al');
    expect(active()?.textContent).toContain('Alice');
    expect(rows()[0].getAttribute('aria-selected')).toBe('false');
    key('ArrowUp');
    expect(active()?.textContent).toContain('Select all');
    key('Enter');
    expect(host.values.value).toEqual(['Alex', 'Bob', 'Alice', 'Alan']);
    expect(rows()[0].getAttribute('aria-selected')).toBe('true');
    key('ArrowDown');
    expect(active()?.textContent).toContain('Alice');
    key('ArrowDown');
    expect(active()?.textContent).toContain('Alan');
    key('ArrowDown');
    expect(active()?.textContent).toContain('Add “al”');
    rows()[0].click();
    render();
    expect(host.values.value).toEqual(['Alex', 'Bob']);
    expect(rows()[0].getAttribute('aria-selected')).toBe('false');
  });

  it('caps bulk and individual picks, keeps external values, and permits removal', () => {
    const { host, rows, key, root, render, type } = setup();
    host.limit.set(2);
    render();
    key('ArrowDown');
    key('ArrowUp');
    key('Enter');
    expect(host.values.value).toEqual(['Alice', 'Alan']);
    expect(root.querySelector('[role=status]')?.textContent).toContain('Limit reached: 2 options');
    expect(rows()[0].getAttribute('aria-selected')).toBe('false');
    expect(rows()[4].getAttribute('aria-disabled')).toBe('true');
    rows()[4].click();
    expect(host.values.value).toEqual(['Alice', 'Alan']);
    type('al');
    expect(rows()).toHaveLength(4);
    expect(rows()[0].getAttribute('aria-selected')).toBe('true');
    key('ArrowUp');
    key('Enter');
    expect(host.values.value).toEqual([]);
    host.values.setValue(['Alice', 'Bob', 'Alan']);
    render();
    expect(root.querySelectorAll('.vd-multi-select__chip')).toHaveLength(3);
    rows()[1].click();
    render();
    expect(host.values.value).toEqual(['Bob', 'Alan']);
    expect(rows()[1].getAttribute('aria-disabled')).toBe('true');
    rows()[3].click();
    render();
    expect(rows()[1].hasAttribute('aria-disabled')).toBe(false);
  });

  it('offers creation alongside the empty message and leaves values to the application', () => {
    const { host, type, rows, input, key, list, render } = setup();
    type('  New  ');
    expect(rows()).toHaveLength(1);
    expect(rows()[0].getAttribute('aria-selected')).toBe('false');
    expect(list.querySelector('p')?.textContent).toContain('No options');
    key('Enter');
    expect(input.value).toBe('');
    expect(host.created).toEqual(['New']);
    expect(host.values.value).toEqual([]);
    type('  aLiCe ');
    expect(rows().some((row) => row.textContent.includes('Add'))).toBe(false);
    type('  ');
    expect(rows().some((row) => row.textContent.includes('Add'))).toBe(false);
    type('Next', true);
    expect(rows()).toHaveLength(0);
    key('Enter');
    input.dispatchEvent(new CompositionEvent('compositionend'));
    render();
    expect(rows()).toHaveLength(1);
    host.loading.set(true);
    render();
    expect(rows()).toHaveLength(0);
    host.loading.set(false);
    render();
    rows()[0].click();
    render();
    expect(host.created).toEqual(['New', 'Next']);
    expect(input.value).toBe('');
  });

  it('shares remote debounce, trimming, deduplication and loading/error announcements', () => {
    const { host, rows, key, list, root, type, render } = setup();
    host.remote.set(true);
    host.creatable.set(false);
    host.all.set(false);
    render();
    key('ArrowDown');
    type('a');
    vi.advanceTimersByTime(200);
    type('  abc ');
    vi.advanceTimersByTime(249);
    expect(host.queries).toEqual(['']);
    expect(rows()).toHaveLength(4);
    host.names.set([]);
    render();
    expect(list.getAttribute('aria-busy')).toBe('true');
    expect(root.querySelector('p[role=status]')?.textContent).toBe('Wait');
    vi.advanceTimersByTime(1);
    type('abc');
    vi.advanceTimersByTime(250);
    expect(host.queries).toEqual(['', 'abc']);
    host.error.set('Offline');
    render();
    expect(list.hasAttribute('aria-busy')).toBe(false);
    expect(list.textContent.trim()).toBe('Offline');
    host.loading.set(true);
    render();
    expect(list.textContent.trim()).toBe('Wait');
    key('Escape');
    expect(root.querySelector('p[role=status]')?.textContent).toBe('');
    key('ArrowDown');
    expect(host.queries).toEqual(['', 'abc', '']);
  });

  it.each(['Escape', 'disable', 'destroy', 'dismiss'])('cancels pending search on %s', (action) => {
    const { fixture, host, key, list, type, render } = setup();
    host.remote.set(true);
    render();
    type('abc');
    if (action === 'destroy') fixture.destroy();
    else if (action === 'disable') {
      host.values.disable();
      render();
    } else if (action === 'dismiss') list.hidePopover();
    else key(action);
    vi.advanceTimersByTime(300);
    expect(host.queries).toEqual([]);
  });
});
