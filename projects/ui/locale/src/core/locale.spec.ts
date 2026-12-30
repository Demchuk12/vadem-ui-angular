import { vdLocaleDe } from './de';
import { vdLocaleEn, vdLocaleUk, vdPlural, type VdLocale } from './locale';
import { vdLocalePl } from './pl';

describe('locale packs', () => {
  it('uses CLDR plural rules, including Ukrainian one/few/many', () => {
    const results = vdLocaleUk.autocomplete.resultsText;
    expect(results(1)).toBe('Доступна 1 підказка.');
    expect(results(3)).toBe('Доступні 3 підказки.');
    expect(results(5)).toBe('Доступно 5 підказок.');
    expect(results(21)).toBe('Доступна 21 підказка.');
    expect(vdLocaleEn.autocomplete.resultsText(1)).toBe('1 suggestion available.');
    expect(vdLocaleEn.autocomplete.resultsText(2)).toBe('2 suggestions available.');
    expect(vdLocaleUk.rating.starLabel(4)).toBe('4 зірки з 5');
  });

  it('falls back to "other" when a form is missing', () => {
    expect(vdPlural('uk', 5, { other: '# items' })).toBe('5 items');
  });

  it.each([
    [1, 'Wybrano 1 element', '1 Element ausgewählt'],
    [3, 'Wybrano 3 elementy', '3 Elemente ausgewählt'],
    [5, 'Wybrano 5 elementów', '5 Elemente ausgewählt'],
    [12, 'Wybrano 12 elementów', '12 Elemente ausgewählt'],
    [22, 'Wybrano 22 elementy', '22 Elemente ausgewählt'],
  ])('counts %i in Polish and German', (count, polish, german) => {
    expect(vdLocalePl.treeSelect!.countText(count)).toBe(polish);
    expect(vdLocaleDe.treeSelect!.countText(count)).toBe(german);
  });

  it.each<[string, VdLocale]>([
    ['uk', vdLocaleUk],
    ['pl', vdLocalePl],
    ['de', vdLocaleDe],
  ])('keeps the %s pack in the same shape as English', (code, pack) => {
    const shape = (o: object): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        v && typeof v === 'object' ? shape(v).map((s) => `${k}.${s}`) : [k],
      );
    expect(pack.code).toBe(code);
    expect(shape(pack).sort()).toEqual(shape(vdLocaleEn).sort());
  });
});
