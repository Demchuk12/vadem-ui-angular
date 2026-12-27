import { TestBed } from '@angular/core/testing';
import { vdLocaleProvider, vdLocaleUk } from '@vadem/ui/locale';
import { VdGallery } from './gallery';
import { boundedIndex, swipeKey } from './core/gallery';

describe('Gallery', () => {
  it('bounds navigation and ignores small and vertical gestures', () => {
    expect(boundedIndex(null, 3)).toBeNull();
    expect(boundedIndex(2, 0)).toBeNull();
    expect(boundedIndex(5, 2)).toBe(1);
    expect(boundedIndex(-1, 2)).toBe(0);
    expect(swipeKey(30, 0)).toBeNull();
    expect(swipeKey(70, 90)).toBeNull();
    expect(swipeKey(-90, 10)).toBe('ArrowRight');
    expect(swipeKey(90, 10)).toBe('ArrowLeft');
  });

  it('mirrors keys, keeps the boundary button focused and restores the last thumbnail', async () => {
    const fixture = TestBed.createComponent(VdGallery);
    const root = fixture.nativeElement as HTMLElement;
    document.body.append(root);
    root.dir = 'rtl';
    fixture.componentRef.setInput(
      'items',
      ['a', 'b', 'c'].map((alt) => ({ src: alt, alt })),
    );
    await fixture.whenStable();
    const dialog = root.querySelector('dialog')!;
    dialog.showModal = () => {
      dialog.open = true;
    };
    const thumbs = root.querySelectorAll('li button');
    const next = dialog.querySelectorAll('button')[2];
    const press = (key: string) =>
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    thumbs[0].dispatchEvent(new MouseEvent('click'));
    await fixture.whenStable();
    press('ArrowLeft');
    expect(fixture.componentInstance.index()).toBe(1);
    press('Home');
    expect(fixture.componentInstance.index()).toBe(0);
    next.focus();
    press('End');
    await fixture.whenStable();
    expect(next.getAttribute('aria-disabled')).toBe('true');
    next.click();
    expect(fixture.componentInstance.index()).toBe(2);
    expect(document.activeElement).toBe(next);
    dialog.open = false;
    dialog.dispatchEvent(new Event('close'));
    await fixture.whenStable();
    expect(fixture.componentInstance.index()).toBeNull();
    expect(document.activeElement).toBe(thumbs[2]);
  });

  it('isolates load events, preloads only neighbours and handles shrinking lists', async () => {
    TestBed.configureTestingModule({ providers: [vdLocaleProvider(vdLocaleUk)] });
    const fixture = TestBed.createComponent(VdGallery);
    const root = fixture.nativeElement as HTMLElement;
    const items = ['a', 'b', 'c', 'd'].map((alt) => ({
      src: alt + '.png',
      thumbnail: 'thumb.png',
      alt,
    }));
    fixture.componentRef.setInput('items', items);
    await fixture.whenStable();
    const dialog = root.querySelector('dialog')!;
    dialog.showModal = () => {
      dialog.open = true;
    };
    expect(dialog.querySelectorAll('img')).toHaveLength(0);
    root.querySelectorAll('li button')[1].dispatchEvent(new MouseEvent('click'));
    await fixture.whenStable();
    expect(dialog.textContent).toContain('2 із 4');
    expect(
      Array.from(dialog.querySelectorAll(':scope > img'), (img) => img.getAttribute('src')),
    ).toEqual(['a.png', 'c.png']);
    const old = dialog.querySelector('figure img')!;
    fixture.componentInstance.index.set(3);
    await fixture.whenStable();
    old.dispatchEvent(new Event('load'));
    await fixture.whenStable();
    expect(dialog.querySelector('figure')?.dataset['state']).toBe('loading');
    dialog.querySelector('figure img')!.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(dialog.querySelector('figure')?.dataset['state']).toBe('error');
    fixture.componentRef.setInput('items', items.slice(0, 2));
    await fixture.whenStable();
    expect(fixture.componentInstance.index()).toBe(1);
    dialog.querySelector('figure img')!.dispatchEvent(new Event('load'));
    await fixture.whenStable();
    expect(dialog.querySelector('figure')?.dataset['state']).toBe('ready');
    fixture.componentRef.setInput('items', []);
    await fixture.whenStable();
    expect(fixture.componentInstance.index()).toBeNull();
    expect(root.children.length).toBe(0);
  });
});
