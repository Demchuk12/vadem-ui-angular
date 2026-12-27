import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { VdField } from '@vadem/ui/field';
import { VD_TREE } from '@vadem/ui/tree';
import { installFakePopover } from '../../test-utils/fake-popover';
import { VdTreeSelect } from './tree-select';

@Component({
  imports: [VdTreeSelect, VD_TREE, VdField, FormsModule, ReactiveFormsModule, FormField],
  template: `
    <vd-field label="Folder" hint="Pick" error="Required">
      <vd-tree-select [formControl]="folder" clearable>
        <ul vdTree>
          <li vdTreeItem label="Parent" value="p" [(expanded)]="expanded">
            <ul vdTreeGroup>
              <li vdTreeItem label="Child" value="c"></li>
            </ul>
          </li>
        </ul>
      </vd-tree-select>
    </vd-field>
    <vd-tree-select checkable [(ngModel)]="checked" [displayWith]="label">
      <ul vdTree>
        <li vdTreeItem label="A" value="a"></li>
      </ul>
    </vd-tree-select>
    <vd-tree-select [formField]="fields.key">
      <ul vdTree>
        <li vdTreeItem label="Key" value="k"></li>
      </ul>
    </vd-tree-select>
    <ul vdTree checkable [formField]="fields.keys">
      <li vdTreeItem label="K" value="k"></li>
    </ul>
  `,
})
class Host {
  readonly folder = new FormControl('c', Validators.required);
  readonly expanded = signal(false);
  readonly checked = signal<ReadonlySet<string>>(new Set(['outside']));
  readonly label = (key: string) => key.toUpperCase();
  readonly data = signal<{ key: string | null; keys: ReadonlySet<string> }>({
    key: null,
    keys: new Set(),
  });
  readonly fields = form(this.data);
}

describe('Tree select', () => {
  beforeAll(installFakePopover);
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.replaceChildren();
  });
  async function setup() {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    const fixture = TestBed.createComponent(Host);
    const root = fixture.nativeElement as HTMLElement;
    document.body.appendChild(root);
    fixture.detectChanges();
    await Promise.resolve();
    await fixture.whenStable();
    const triggers = root.querySelectorAll<HTMLButtonElement>('.vd-select__trigger');
    const trees = root.querySelectorAll('ul[vdTree]');
    const items = root.querySelectorAll<HTMLElement>('li');
    return { fixture, root, host: fixture.componentInstance, triggers, trees, items };
  }
  it('registers only the trigger, reveals selection locally and commits with focus return', async () => {
    const {
      fixture,
      root,
      host,
      triggers: [trigger],
      trees: [tree],
      items: [parent, child],
    } = await setup();
    expect(trigger.getAttribute('aria-haspopup')).toBe('tree');
    expect(trigger.getAttribute('aria-controls')).toBe(root.querySelector('[popover]')!.id);
    expect(root.querySelector('label')?.htmlFor).toBe(trigger.id);
    expect(tree.getAttribute('aria-required')).toBe('true');
    expect(trigger.textContent).toContain('Child');
    const panel = root.querySelector('[popover]')!;
    panel.dispatchEvent(Object.assign(new Event('beforetoggle'), { newState: 'open' }));
    trigger.click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(child);
    expect(host.expanded()).toBe(false);
    parent.click();
    await fixture.whenStable();
    expect(host.folder.value).toBe('p');
    expect(document.activeElement).toBe(trigger);
    host.folder.reset();
    host.folder.markAsTouched();
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect(trigger.getAttribute('aria-describedby')).toContain(
      root.querySelector('.vd-field__error')!.id,
    );
    host.folder.disable();
    await fixture.whenStable();
    expect(trigger.disabled).toBe(true);
  });
  it('writes sets through ngModel while retaining absent labels', async () => {
    const { fixture, triggers, items, host } = await setup();
    expect(triggers[1].textContent).toContain('OUTSIDE');
    items[2].click();
    await fixture.whenStable();
    expect(host.checked()).toEqual(new Set(['outside', 'a']));
    expect(triggers[1].textContent).toContain('OUTSIDE, A');
  });
  it('round trips Signal Forms for both modes', async () => {
    const { fixture, items, host } = await setup();
    items[3].click();
    items[4].click();
    await fixture.whenStable();
    expect(host.data()).toEqual({ key: 'k', keys: new Set(['k']) });
    host.data.set({ key: null, keys: new Set() });
    await fixture.whenStable();
    expect(items[4].getAttribute('aria-checked')).toBe('false');
    expect(items[3].getAttribute('aria-selected')).toBe('false');
  });
});
