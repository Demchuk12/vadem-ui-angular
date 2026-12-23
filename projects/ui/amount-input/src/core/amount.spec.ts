import { vdCurrencyInfo, vdFormatAmount, vdParseAmount } from './amount';

describe('amounts', () => {
  const uk = { locale: 'uk', fractionDigits: 2 };
  it.each([
    ['1 234,5', 1234.5],
    ['-₴1,234.50', -1234.5],
    ['₴ 12', 12],
    ['12 USD', null],
    ['£12', null],
    ['90071992547409,91', null],
    ['1\u00a0234,50 ₴', 1234.5],
    ['UAH 1\u2009234', 1234],
    ["1'234.5", 1234.5],
    ['1,234.50', 1234.5],
    ['1.234,50', 1234.5],
    ['1.234.567', 1234567],
    ['1,234,567', 1234567],
    ['1.234', 1234],
    ['1,234', null],
    ['0.125', null],
    ['0.12', 0.12],
    ['0.125.000', null],
    ['−,5', -0.5],
    ['–12', -12],
    ['-4.', -4],
    ['.5', 0.5],
    ['12,34,5.6', null],
    ['1.23.456', null],
    ['1.234.567,89', 1234567.89],
    ['1,23.5', null],
    ['1.2.3,4', null],
    ['1.2,3.4', null],
    ['12,340', null],
    ['1e5', null],
    ['1-2', null],
    ['-', null],
    ['', null],
    ['.', null],
    ['90071992547409,92', null],
  ] as const)('reads %s', (text, expected) =>
    expect(vdParseAmount(text, { ...uk, currency: 'UAH' })).toBe(expected),
  );
  it('uses the precision to disambiguate a single foreign separator', () => {
    expect(vdParseAmount('1.234', { ...uk, fractionDigits: 3 })).toBe(1.234);
    expect(vdParseAmount('1,234', { locale: 'en', fractionDigits: 2 })).toBe(1234);
  });
  it.each(['uk', 'en', 'de', 'pl', 'fr', 'ar', 'de-CH'])(
    'round trips %s with Latin digits',
    (locale) => {
      for (const currency of [undefined, 'USD']) {
        const options = { locale, fractionDigits: 2, currency };
        for (const value of [0, 1234, -1234.5, 1234567.89]) {
          const text = vdFormatAmount(value, options);
          expect(text).toMatch(/[0-9]/);
          expect(vdParseAmount(text, options)).toBe(value);
        }
      }
    },
  );
  it('pads only fractional currency amounts', () => {
    const options = { locale: 'en', fractionDigits: 2 };
    expect(vdFormatAmount(1234.5, options)).toBe('1,234.5');
    expect(vdFormatAmount(1234.5, { ...options, currency: 'USD' })).toBe('1,234.50');
    expect(vdFormatAmount(1234, { ...options, currency: 'USD' })).toBe('1,234');
  });
  it('resolves currency precision and preserves unknown codes', () => {
    expect(vdCurrencyInfo('JPY', 'en').digits).toBe(0);
    expect(vdCurrencyInfo('KWD', 'en').digits).toBe(3);
    for (const code of ['zzq', 'XYZ!'])
      expect(vdCurrencyInfo(code, 'en')).toEqual({ symbol: code, digits: 2 });
  });
});
