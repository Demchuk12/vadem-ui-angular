import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { provideVdLocale, vdLocaleUk } from '@vadem/ui/locale';
import { VdCombobox, VdOption } from '@vadem/ui/select';
import { installFakePopover } from '../../test-utils/fake-popover';

@Component({
  imports: [ReactiveFormsModule, VdCombobox, VdOption],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <vd-combobox
      [formControl]="control"
      [remote]="remote()"
      [loading]="loading()"
      [loadingText]="loadingText()"
      [errorText]="error()"
      [selectedLabel]="fallback()"
      (queryChange)="queries.push($event)"
    >
      @for (name of names(); track name) {
        <vd-option [value]="name" [disabled]="name === 'Disabled'">{{ name }}!</vd-option>
      }
    </vd-combobox>
  `,
})
class Host {
  readonly control = new FormControl<string | null>(null);
  readonly remote = signal(true);
  readonly loading = signal(false);
  readonly loadingText = signal<string | undefined>(undefined);
  readonly error = signal('');
  readonly fallback = signal('Initial');
  readonly names = signal<string[]>([]);
  readonly queries: string[] = [];
}

describe('remote combobox', () => {
  beforeAll(installFakePopover);
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  function setup() {
    const fixture = TestBed.createComponent(Host);
    const render = () => fixture.detectChanges();
    render();
    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector('input')!;
    const list = root.querySelector<HTMLElement>('[role=listbox]')!;
    const type = (value: string) => {
      input.value = value;
      input.dispatchEvent(new Event('input'));
      render();
    };
    const key = (key: string) => {
      const event = new KeyboardEvent('keydown', { key, cancelable: true });
      input.dispatchEvent(event);
      render();
      return event;
    };
    return { host: fixture.componentInstance, fixture, render, root, input, list, type, key };
  }

  it('opens immediately, debounces from the last edit and deduplicates trimmed queries until closed', () => {
    const { host, input, type, key } = setup();
    input.click();
    expect(host.queries).toEqual(['']);
    type('a');
    vi.advanceTimersByTime(200);
    type('  ab ');
    vi.advanceTimersByTime(249);
    expect(host.queries).toEqual(['']);
    vi.advanceTimersByTime(1);
    type('abc');
    type('ab');
    vi.advanceTimersByTime(250);
    expect(host.queries).toEqual(['', 'ab']);
    type(' ');
    vi.advanceTimersByTime(250);
    key('Escape');
    key('ArrowDown');
    expect(host.queries).toEqual(['', 'ab', '', '']);
  });

  it.each(['Escape', 'Tab', 'choose', 'blur', 'disable', 'destroy', 'dismiss', 'reset'])(
    'cancels typed opening on %s',
    (action) => {
      const { host, input, type, key, fixture, list, render } = setup();
      host.names.set(['One']);
      render();
      type('different');
      expect(host.queries).toEqual([]);
      switch (action) {
        case 'choose':
          key('Enter');
          expect(host.control.value).toBe('One');
          break;
        case 'blur':
          input.dispatchEvent(new Event('blur'));
          break;
        case 'disable':
          host.control.disable();
          render();
          break;
        case 'destroy':
          fixture.destroy();
          break;
        case 'dismiss':
          list.hidePopover();
          break;
        case 'reset':
          host.control.reset();
          render();
          expect(input.value).toBe('');
          break;
        default:
          key(action);
      }
      vi.advanceTimersByTime(300);
      expect(host.queries).toEqual([]);
    },
  );

  it('keeps all results during loading and announces only open remote messages', () => {
    const { host, root, list, type, render, key } = setup();
    const status = root.querySelector('[role=status]')!;
    expect(root.querySelectorAll('[role=status]')).toHaveLength(1);
    expect(status.classList.contains('vd-visually-hidden')).toBe(true);
    expect(status.textContent).toBe('');
    type('unrelated');
    expect(list.textContent?.trim()).toBe('Loading…');
    expect(status.textContent).toBe('Loading…');
    vi.advanceTimersByTime(250);
    render();
    expect(status.textContent).toBe('No options');
    host.loading.set(true);
    render();
    expect(list.getAttribute('aria-busy')).toBe('true');
    expect(status.textContent).toBe('Loading…');
    expect(list.textContent?.trim()).toBe('Loading…');
    host.names.set(['One', 'Two']);
    host.loadingText.set('Wait');
    render();
    expect(list.querySelectorAll('[role=option]:not([hidden])')).toHaveLength(2);
    expect(status.textContent).toBe('Wait');
    host.names.set([]);
    host.loading.set(false);
    host.error.set('Failed');
    render();
    expect(list.hasAttribute('aria-busy')).toBe(false);
    expect(status.textContent).toBe('Failed');
    expect(list.textContent?.trim()).toBe('Failed');
    expect(list.querySelector('.vd-listbox__empty')?.getAttribute('aria-hidden')).toBe('true');
    key('Escape');
    expect(status.textContent).toBe('');
  });

  it('waits for the end of a composition and keeps focus when the list itself is pressed', () => {
    const { host, input, list, key } = setup();
    key('ArrowDown');
    input.value = 'に';
    input.dispatchEvent(new InputEvent('input', { isComposing: true }));
    vi.advanceTimersByTime(300);
    expect(host.queries).toEqual(['']);
    input.dispatchEvent(new CompositionEvent('compositionend'));
    vi.advanceTimersByTime(250);
    expect(host.queries).toEqual(['', 'に']);
    const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    list.dispatchEvent(press);
    expect(press.defaultPrevented).toBe(true);
  });

  it('uses the Ukrainian pack', () => {
    TestBed.configureTestingModule({ providers: [provideVdLocale(vdLocaleUk)] });
    const { host, root, key } = setup();
    host.loading.set(true);
    key('ArrowDown');
    expect(root.querySelector('[role=status]')?.textContent).toBe('Завантаження…');
  });

  it('prefers typed, rendered, remembered and supplied labels in order, clearing on reset', () => {
    const { host, input, type, key, render } = setup();
    host.control.setValue('Other');
    render();
    expect(input.value).toBe('Initial');
    host.names.set(['One']);
    render();
    type('text');
    expect(input.value).toBe('text');
    key('Enter');
    host.names.set([]);
    render();
    expect(input.value).toBe('One!');
    host.names.set(['Other']);
    render();
    expect(input.value).toBe('One!');
    host.control.setValue('Other');
    render();
    expect(input.value).toBe('Other!');
    host.control.setValue('Missing');
    render();
    expect(input.value).toBe('Initial');
    host.fallback.set('');
    render();
    expect(input.value).toBe('');
    host.fallback.set('Supplied');
    host.control.reset();
    render();
    expect(input.value).toBe('');
  });

  it('activates new enabled results and prevents Enter selecting removed results or submitting text', () => {
    const { host, input, type, key, render, list } = setup();
    type('query');
    host.names.set(['Disabled', 'New']);
    render();
    render();
    expect(input.getAttribute('aria-activedescendant')).toBe(
      list.querySelectorAll('vd-option')[1].id,
    );
    host.names.set(['Disabled', 'First', 'New']);
    render();
    render();
    expect(input.getAttribute('aria-activedescendant')).toBe(
      list.querySelectorAll('vd-option')[1].id,
    );
    host.names.set([]);
    render();
    render();
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
    expect(key('Enter').defaultPrevented).toBe(true);
    expect(host.control.value).toBeNull();
    expect(input.value).toBe('');
  });

  it('preserves local filtering, empty markup and label behavior without emitting', () => {
    const { host, root, list, input, type, render } = setup();
    host.remote.set(false);
    host.loading.set(true);
    host.error.set('Failed');
    host.names.set(['One']);
    host.control.setValue('Missing');
    render();
    expect(input.value).toBe('');
    input.click();
    type('two');
    vi.advanceTimersByTime(300);
    expect(host.queries).toEqual([]);
    expect(list.querySelector('vd-option')!.hasAttribute('hidden')).toBe(true);
    expect(list.querySelector('p')?.outerHTML).toBe('<p class="vd-listbox__empty">No options</p>');
    expect(list.hasAttribute('aria-busy')).toBe(false);
    expect(root.querySelector('[role=status]')).toBeNull();
  });
});
