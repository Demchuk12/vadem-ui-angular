import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { installFakePopover } from '../../test-utils/fake-popover';
import { VdTooltip } from './tooltip';

@Component({
  imports: [VdTooltip],
  template: `
    <main>
      <button vdTooltip="Details" [attr.aria-describedby]="ids()">Save</button>
      <button vdTooltip="Close"><svg aria-hidden="true"></svg></button>
      <label for="vat">VAT number</label>
      <input id="vat" vdTooltip="Ten digits" />
    </main>
  `,
})
class Host {
  readonly ids = signal('hint extra');
}

describe('VdTooltip', () => {
  beforeAll(installFakePopover);

  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const [button, icon] = root.querySelectorAll('button');
    const [tip, label] = root.querySelectorAll('[role=tooltip]');
    return { fixture, button, icon, tip, label };
  }

  it('adds and removes only its description and labels an icon-only trigger', () => {
    const { fixture, button, icon, tip, label } = setup();
    expect(button.getAttribute('aria-describedby')).toBe(`hint extra ${tip.id}`);
    expect(icon.getAttribute('aria-labelledby')).toBe(label.id);
    fixture.destroy();
    expect(button.getAttribute('aria-describedby')).toBe('hint extra');
    expect(icon.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('retains its description when the binding switches to an error', async () => {
    const { fixture, button, tip } = setup();
    fixture.componentInstance.ids.set('error');
    fixture.detectChanges();
    await Promise.resolve();
    expect(button.getAttribute('aria-describedby')).toBe(`error ${tip.id}`);
    fixture.destroy();
    await Promise.resolve();
    expect(button.getAttribute('aria-describedby')).toBe('error');
  });

  it('describes a field named by its label instead of renaming it', () => {
    const { fixture } = setup();
    const field = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    expect(field.hasAttribute('aria-labelledby')).toBe(false);
    expect(field.getAttribute('aria-describedby')).toMatch(/^vd-tooltip/);
  });
});
