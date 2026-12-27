import { Component, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vdLocaleUk } from './core/locale';
import { provideVdLocale, vdLocaleProvider, vdTexts } from './locale';

@Component({
  selector: 'vd-probe',
  template: `{{ t().closeLabel }}|{{ t().label }}`,
})
class Probe {
  readonly closeLabel = input<string>();
  readonly label = input<string>();
  protected readonly t = vdTexts('toast', { closeLabel: this.closeLabel, label: this.label });
}

@Component({
  selector: 'vd-uk-subtree',
  imports: [Probe],
  providers: [vdLocaleProvider(vdLocaleUk)],
  template: `<vd-probe />`,
})
class UkSubtree {}

@Component({
  imports: [Probe, UkSubtree],
  template: `<vd-probe /><vd-probe closeLabel="Сховати" /><vd-uk-subtree />`,
})
class Host {}

const texts = (root: HTMLElement) =>
  [...root.querySelectorAll('vd-probe')].map((el) => el.textContent?.trim());

describe('vdTexts', () => {
  it('uses English by default, inputs override, and a subtree can provide another locale', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    expect(texts(fixture.nativeElement)).toEqual([
      'Close|Notifications',
      'Сховати|Notifications',
      'Закрити|Сповіщення',
    ]);
  });

  it('provideVdLocale switches the application default', async () => {
    TestBed.configureTestingModule({ providers: [provideVdLocale(vdLocaleUk)] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    expect(texts(fixture.nativeElement)[0]).toBe('Закрити|Сповіщення');
  });

  it('falls back to English for entries a custom pack does not have yet', () => {
    const { removeLabel, selectionLabel } = vdLocaleUk.multiSelect;
    const pack = { ...vdLocaleUk, multiSelect: { removeLabel, selectionLabel } };
    TestBed.configureTestingModule({ providers: [provideVdLocale(pack)] });
    const texts = TestBed.runInInjectionContext(() =>
      vdTexts('multiSelect', {
        selectAllText: signal(undefined),
        selectionLabel: signal(undefined),
      }),
    );
    expect(texts().selectAllText).toBe('Select all');
    expect(texts().selectionLabel(2)).toBe('Обрано: 2');
  });

  it('falls back to English for optional chart entries missing from a custom pack', () => {
    const { tableLabel, categoryLabel, rangeLabel, trendSummary, totalLabel, otherLabel } =
      vdLocaleUk.chart;
    const pack = {
      ...vdLocaleUk,
      chart: { tableLabel, categoryLabel, rangeLabel, trendSummary, totalLabel, otherLabel },
    };
    TestBed.configureTestingModule({ providers: [provideVdLocale(pack)] });
    const texts = TestBed.runInInjectionContext(() =>
      vdTexts('chart', {
        rowLabel: signal(undefined),
        seriesLabel: signal(undefined),
        pointLabel: signal(undefined),
        xLabel: signal(undefined),
        yLabel: signal(undefined),
      }),
    );
    expect(texts()).toEqual({
      rowLabel: 'Row',
      seriesLabel: 'Series',
      pointLabel: 'Point',
      xLabel: 'X',
      yLabel: 'Y',
    });
  });
});
