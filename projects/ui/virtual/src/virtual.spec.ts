import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VdVirtual, VdVirtualRow } from './virtual';

@Component({
  imports: [VdVirtual, VdVirtualRow],
  template: `<div [vdVirtual]="count()" [vdVirtualRowHeight]="40" #v="vdVirtual">
    <div style="position:sticky;top:0px"></div>
    <table>
      <tbody>
        <tr aria-hidden="true">
          <td [style.height.px]="v.before()"></td>
        </tr>
        @for (id of ids.slice(v.start(), v.end()); track id) {
          <tr [vdVirtualRow]="id">
            <td>
              <button>{{ id }}</button>
            </td>
          </tr>
        }
        <tr aria-hidden="true">
          <td [style.height.px]="v.after()"></td>
        </tr>
      </tbody>
    </table>
  </div>`,
})
class Host {
  readonly ids = Array.from({ length: 10000 }, (_, i) => i);
  readonly count = signal(this.ids.length);
}

describe('VdVirtual', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  function setup() {
    const frames: FrameRequestCallback[] = [];
    let resize!: () => void;
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = disconnect;
      },
    );
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.push(callback);
      return 42;
    });
    const cancel = vi.spyOn(window, 'cancelAnimationFrame');
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element = fixture.debugElement.children[0];
    const host: HTMLElement = element.nativeElement;
    const v = element.injector.get(VdVirtual);
    const size = { height: 40, viewport: 200 };
    Object.defineProperty(host, 'clientHeight', { get: () => size.viewport });
    vi.spyOn(host.firstElementChild!, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 200, 30),
    );
    vi.spyOn(HTMLTableRowElement.prototype, 'getBoundingClientRect').mockImplementation(
      () => new DOMRect(0, 80 + v.before() - host.scrollTop, 200, size.height),
    );
    function flush() {
      for (const callback of frames.splice(0)) callback(0);
      fixture.detectChanges();
    }
    function scroll(top: number) {
      host.scrollTop = top;
      host.dispatchEvent(new Event('scroll'));
    }
    return { fixture, host, v, size, flush, scroll, resize: () => resize(), disconnect, cancel };
  }
  it('starts with the SSR guess, then measures and keeps the anchor on resize', () => {
    const { v, host, size, flush, resize, scroll } = setup();
    expect(v.end()).toBe(15);
    flush();
    expect(v.end()).toBe(10);
    scroll(880);
    flush();
    expect(v.start()).toBe(15);
    expect(host.querySelector('[aria-rowindex]')?.getAttribute('aria-rowindex')).toBe('17');
    size.height = 50;
    size.viewport = 500;
    resize();
    flush();
    expect(host.scrollTop).toBe(1080);
    expect(v.start()).toBe(15);
    expect(v.end()).toBe(35);
    expect(v.before()).toBe(750);
  });
  it('measures the viewport during the first render, without waiting for a frame', () => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(200);
    const { v } = setup();
    expect(v.end()).toBe(10);
  });
  it('ignores layout rounding so that a native smooth scroll is not cancelled', () => {
    const { host, size, flush, scroll } = setup();
    flush();
    const write = vi.fn();
    scroll(200000);
    Object.defineProperty(host, 'scrollTop', { get: () => 200000, set: write });
    size.height = 40.016;
    flush();
    expect(write).not.toHaveBeenCalled();
    size.height = 41;
    host.dispatchEvent(new Event('scroll'));
    flush();
    expect(write).toHaveBeenCalled();
  });
  it('allows for static and sticky content and moves focus before removal', () => {
    const { v, host, flush, scroll } = setup();
    flush();
    v.scrollToIndex(50);
    flush();
    expect(host.scrollTop).toBe(1920);
    v.scrollToIndex(46);
    flush();
    expect(host.scrollTop).toBe(1890);
    host.querySelector('button')!.focus();
    flush();
    scroll(100000);
    flush();
    expect(document.activeElement).toBe(host);
  });
  it('replenishes both edges when a control receives focus', () => {
    const { host, v, flush, scroll } = setup();
    // jsdom decides :focus-visible from earlier events, so it differs between runs.
    const matches = Element.prototype.matches;
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selector) {
      return selector === ':focus-visible' || matches.call(this, selector);
    });
    scroll(880);
    flush();
    const last = v.end() - 1;
    const buttons = host.querySelectorAll('button');
    buttons[buttons.length - 1].focus();
    flush();
    expect(v.end()).toBeGreaterThan(last + 1);
    const first = v.start();
    host.querySelector('button')!.focus();
    flush();
    expect(v.start()).toBeLessThan(first);
    expect(document.activeElement?.textContent).toBe(String(first));
  });
  it('clamps after filtering, clears empty results and releases frame and observers', () => {
    const { fixture, flush, v, scroll, cancel, disconnect } = setup();
    scroll(300000);
    flush();
    fixture.componentInstance.count.set(12);
    fixture.detectChanges();
    expect(v.end()).toBe(12);
    flush();
    expect(v.start()).toBe(2);
    expect(v.end()).toBe(12);
    fixture.componentInstance.count.set(0);
    fixture.detectChanges();
    flush();
    expect([v.start(), v.end(), v.before(), v.after()]).toEqual([0, 0, 0, 0]);
    scroll(0);
    fixture.destroy();
    expect(cancel).toHaveBeenCalledWith(42);
    expect(disconnect).toHaveBeenCalled();
  });
});
