import { TestBed } from '@angular/core/testing';
import { vdLocaleEn, vdLocaleProvider } from '@vadem/ui/locale';
import { VdTableOfContents } from './table-of-contents';
import { currentSection } from './core/section';

describe('Table of contents', () => {
  it('uses the reading line until the last short section', () => {
    const headings = [
      { id: 'a', top: -200 },
      { id: 'b', top: 30 },
      { id: 'c', top: 400 },
    ];
    expect(currentSection(headings, 100, false)).toBe('b');
    expect(currentSection(headings, 100, true)).toBe('c');
    expect(currentSection([], 100, true)).toBeNull();
  });
  it('preserves the current page, resolves old packs and refreshes targets', async () => {
    TestBed.configureTestingModule({
      providers: [vdLocaleProvider({ ...vdLocaleEn, tableOfContents: undefined })],
    });
    const fixture = TestBed.createComponent(VdTableOfContents);
    const root = fixture.nativeElement as HTMLElement;
    const heading = document.createElement('h2');
    heading.id = 'розділ';
    document.body.append(heading);
    try {
      fixture.componentRef.setInput('items', [
        { id: 'missing', label: 'Missing' },
        { id: heading.id, label: 'Section', level: 2 },
      ]);
      await fixture.whenStable();
      expect(root.querySelector('nav')?.getAttribute('aria-label')).toBe('On this page');
      expect(root.querySelectorAll('ol li a')).toHaveLength(2);
      const active = root.querySelector<HTMLAnchorElement>('[aria-current="location"]')!;
      expect(active.href).toBe(
        document.location.href.split('#')[0] + '#' + encodeURIComponent(heading.id),
      );
      expect(active.parentElement?.dataset['level']).toBe('2');
      fixture.componentRef.setInput('items', [{ id: 'missing', label: 'Missing' }]);
      fixture.componentRef.setInput('label', 'Chapters');
      await fixture.whenStable();
      expect(root.querySelector('[aria-current]')).toBeNull();
      expect(root.querySelector('nav')?.getAttribute('aria-label')).toBe('Chapters');
    } finally {
      heading.remove();
    }
  });

  it('follows a query that changed after rendering', async () => {
    const fixture = TestBed.createComponent(VdTableOfContents);
    fixture.componentRef.setInput('items', [{ id: 'one', label: 'One' }]);
    await fixture.whenStable();
    const link = (fixture.nativeElement as HTMLElement).querySelector('a')!;
    const before = document.location.href;
    const stop = (event: Event) => event.preventDefault();
    document.addEventListener('click', stop);
    try {
      history.replaceState(null, '', document.location.pathname + '?view=full');
      link.querySelector('span')!.click();
      expect(link.href).toBe(document.location.href + '#one');
    } finally {
      document.removeEventListener('click', stop);
      history.replaceState(null, '', before);
    }
  });
});
