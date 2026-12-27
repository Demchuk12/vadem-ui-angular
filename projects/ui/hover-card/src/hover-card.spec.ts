import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { installFakePopover } from '../../test-utils/fake-popover';
import { VD_HOVER_CARD } from './hover-card';
import { HoverIntent } from './core/intent';

installFakePopover();

@Component({
  imports: [VD_HOVER_CARD],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template:
    '<a href="#profile" [vdHoverCardTrigger]="p">Profile</a><div vdHoverCard #p="vdHoverCard" placement="start"><button>Details</button></div>',
})
class Host {}

describe('Hover card', () => {
  afterEach(() => vi.useRealTimers());
  it('ignores touch, delays hover, allows crossings and cancels pending opens', () => {
    vi.useFakeTimers();
    const display = vi.fn();
    const intent = new HoverIntent(display);
    intent.pointer(true, 'touch');
    vi.advanceTimersByTime(600);
    intent.pointer(true, 'pen');
    vi.advanceTimersByTime(499);
    expect(display).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(display).toHaveBeenCalledWith(true);
    intent.pointer(false, 'pen');
    vi.advanceTimersByTime(100);
    intent.pointer(true, 'pen');
    intent.focus(true);
    intent.pointer(false, 'pen');
    vi.advanceTimersByTime(600);
    expect(display).not.toHaveBeenCalledWith(false);
    intent.focus(false);
    expect(display).toHaveBeenLastCalledWith(false);
    intent.pointer(true, 'mouse');
    intent.dismiss();
    vi.runAllTimers();
    expect(display).toHaveBeenLastCalledWith(false);
  });

  it('keeps native link semantics and focus across a panel round trip', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    document.body.append(root);
    const a = root.querySelector('a')!;
    const panel = root.querySelector('div')!;
    expect(panel.getAttribute('popover')).toBe('manual');
    expect(panel.dataset['placement']).toBe('start');
    expect(panel.hasAttribute('role')).toBe(false);
    expect(a.hasAttribute('aria-haspopup')).toBe(false);
    const matches = a.matches.bind(a);
    vi.spyOn(a, 'matches').mockImplementation(
      (selector) => selector === ':focus-visible' || matches(selector),
    );
    a.focus();
    expect(panel.matches(':popover-open')).toBe(true);
    root.querySelector('button')!.focus();
    expect(panel.matches(':popover-open')).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(document.activeElement).toBe(a);
    expect(panel.matches(':popover-open')).toBe(false);
    expect(a.dispatchEvent(new PointerEvent('pointerdown', { cancelable: true }))).toBe(true);
  });
});
