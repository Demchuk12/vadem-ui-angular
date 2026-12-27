import { Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injector,
  PLATFORM_ID,
  inject,
  input,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VD_DIALOG, VdDialogs, VdDialogRef } from '@vadem/ui/dialog';

const destroyed = vi.fn();
@Component({
  imports: [VD_DIALOG],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header vdDialogHeader>
      <h2 vdDialogTitle>{{ name() }}</h2>
      <p vdDialogDescription>Details</p>
    </header>
    <footer vdDialogFooter>
      <button vdDialogClose="cancel">Cancel</button><button (click)="ref.close(42)">Apply</button>
    </footer>
  `,
})
class Content {
  readonly name = input('Title', { transform: (name: string) => name.trim() });
  readonly ref = inject<VdDialogRef<number>>(VdDialogRef);
  constructor() {
    inject(DestroyRef).onDestroy(destroyed);
  }
}

describe('VdDialogs', () => {
  beforeEach(() => {
    destroyed.mockClear();
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  });
  const open = () => {
    const ref = TestBed.inject(VdDialogs).open<Content, number>(Content, {
      inputs: { name: ' Example ' },
      size: 'sm',
      placement: 'end',
      dismissible: false,
    });
    TestBed.tick();
    const panel = document.querySelector('vd-dialog-host dialog')!;
    return { ref, panel };
  };
  it('binds inputs, names and options, settles once and removes the content', async () => {
    const { ref, panel } = open();
    expect(panel.hasAttribute('open')).toBe(true);
    expect(panel.getAttribute('aria-labelledby')).toBe(panel.querySelector('h2')!.id);
    expect(panel.getAttribute('aria-describedby')).toBe(panel.querySelector('p')!.id);
    expect(panel.querySelector('h2')!.textContent).toBe('Example');
    expect(panel.getAttribute('data-size')).toBe('sm');
    expect(panel.getAttribute('data-placement')).toBe('end');
    expect(panel.getAttribute('closedby')).toBe('none');
    panel.querySelectorAll('button')[1].click();
    ref.close(13);
    expect(await ref.result).toBe(42);
    expect(destroyed).toHaveBeenCalledTimes(1);
    expect(panel.isConnected).toBe(false);
  });
  it('keeps the host until the exit transition completes', async () => {
    const { ref, panel } = open();
    let complete!: () => void;
    const finished = new Promise<void>((resolve) => (complete = resolve));
    Object.defineProperty(panel, 'getAnimations', {
      value: () => [{ transitionProperty: 'opacity', finished }],
    });
    ref.close(7);
    expect(await ref.result).toBe(7);
    expect(panel.isConnected).toBe(true);
    expect(destroyed).not.toHaveBeenCalled();
    complete();
    await vi.waitFor(() => expect(panel.isConnected).toBe(false));
    expect(destroyed).toHaveBeenCalledOnce();
  });

  it('does not forward string close button values', async () => {
    const { ref, panel } = open();
    panel.querySelector('button')!.click();
    expect(await ref.result).toBeUndefined();
  });
  it('closes on owner destruction even before the first render', async () => {
    const injector = Injector.create({ providers: [], parent: TestBed.inject(Injector) });
    const ref = TestBed.inject(VdDialogs).open(Content, { injector });
    injector.destroy();
    expect(await ref.result).toBeUndefined();
    expect(destroyed).toHaveBeenCalledOnce();
  });
  it('closes the stack on navigation', async () => {
    const first = open().ref;
    const second = open().ref;
    TestBed.inject(Location).go('/next');
    expect(await Promise.all([first.result, second.result])).toEqual([undefined, undefined]);
    expect(destroyed).toHaveBeenCalledTimes(2);
  });
  it('does not mount on the server', async () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    const ref = TestBed.inject(VdDialogs).open(Content);
    expect(await ref.result).toBeUndefined();
    expect(document.querySelector('vd-dialog-host')).toBeNull();
  });
});
