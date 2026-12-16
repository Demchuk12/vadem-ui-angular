import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideVdLocale, vdLocaleUk } from '@vadem/ui/locale';
import { VdBulkBar } from './bulk-bar';

describe('VdBulkBar', () => {
  it('stays hidden when count is 0 and reveals with polite status when count > 0', () => {
    @Component({
      imports: [VdBulkBar],
      template: `
        <vd-bulk-bar
          [count]="count()"
          label="Масові дії"
          [selectionLabel]="format"
          clearLabel="Скасувати вибір"
          (clear)="cleared.set(cleared() + 1)"
        >
          <button type="button">Архівувати</button>
        </vd-bulk-bar>
      `,
    })
    class Host {
      readonly count = signal(0);
      readonly cleared = signal(0);
      readonly format = (n: number) => `Вибрано: ${n}`;
    }

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const bar = fixture.nativeElement.querySelector('vd-bulk-bar') as HTMLElement;
    expect(bar.hidden).toBe(true);
    expect(bar.getAttribute('role')).toBe('region');
    expect(bar.getAttribute('aria-label')).toBe('Масові дії');

    fixture.componentInstance.count.set(3);
    fixture.detectChanges();
    expect(bar.hidden).toBe(false);
    expect(bar.querySelector('[role="status"]')?.textContent?.trim()).toBe('Вибрано: 3');

    const clearBtn = bar.querySelector('.vd-bulk-bar__clear') as HTMLButtonElement;
    clearBtn.click();
    expect(fixture.componentInstance.cleared()).toBe(1);

    bar.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(fixture.componentInstance.cleared()).toBe(2);
  });

  it('takes default strings from the active locale', async () => {
    const texts = async () => {
      const fixture = TestBed.createComponent(VdBulkBar);
      fixture.componentRef.setInput('count', 2);
      await fixture.whenStable();
      const bar = fixture.nativeElement as HTMLElement;
      return [
        bar.getAttribute('aria-label'),
        bar.querySelector('[role="status"]')?.textContent?.trim(),
        bar.querySelector('.vd-bulk-bar__clear')?.textContent?.trim(),
      ];
    };
    expect(await texts()).toEqual(['Bulk actions', '2 selected', 'Clear selection']);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideVdLocale(vdLocaleUk)] });
    expect(await texts()).toEqual(['Масові дії', 'Обрано: 2', 'Скасувати вибір']);
  });
});
