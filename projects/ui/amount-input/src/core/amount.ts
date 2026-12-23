interface AmountOptions {
  locale: string;
  fractionDigits: number;
  currency?: string;
}

export function vdCurrencyInfo(currency: string, locale: string) {
  if (!/^[a-z]{3}$/i.test(currency)) return { symbol: currency, digits: 2 };
  const format = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    numberingSystem: 'latn',
  });
  const symbol = format.formatToParts(0).find((part) => part.type === 'currency')?.value;
  return {
    symbol: !symbol || symbol === currency.toUpperCase() ? currency : symbol,
    digits: format.resolvedOptions().maximumFractionDigits ?? 2,
  };
}

export function vdFormatAmount(
  value: number,
  { locale, fractionDigits, currency }: AmountOptions,
): string {
  return new Intl.NumberFormat(locale, {
    numberingSystem: 'latn',
    useGrouping: true,
    minimumFractionDigits: currency && !Number.isInteger(value) ? fractionDigits : 0,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function vdParseAmount(
  text: string,
  { locale, fractionDigits, currency }: AmountOptions,
): number | null {
  const parts = new Intl.NumberFormat(locale, {
    numberingSystem: 'latn',
    useGrouping: true,
  }).formatToParts(-1234567.8);
  const decimal = parts.find((part) => part.type === 'decimal')?.value;
  const group = parts.find((part) => part.type === 'group')?.value;
  let raw = text.replace(/[\u061c\u200e\u200f]/g, '').trim();
  const negative = /^[-−–]/.test(raw);
  if (negative) raw = raw.slice(1).trim();
  if (currency) {
    for (const token of [currency, vdCurrencyInfo(currency, locale).symbol]) {
      if (raw.toUpperCase().startsWith(token.toUpperCase())) raw = raw.slice(token.length);
      else if (raw.toUpperCase().endsWith(token.toUpperCase())) raw = raw.slice(0, -token.length);
    }
  }
  raw = raw.replace(/[\s'’]/g, '');
  if (group && !/[.,]/.test(group)) raw = raw.replaceAll(group, '');
  const dot = raw.lastIndexOf('.');
  const comma = raw.lastIndexOf(',');
  const last = Math.max(dot, comma);
  const mark = raw[last];
  const grouped =
    last >= 0 &&
    (dot < 0 || comma < 0) &&
    (raw.indexOf(mark) !== last ||
      (mark !== decimal && raw.length - last === 4 && fractionDigits < 3 && raw[0] !== '0'));
  const split = last >= 0 && !grouped;
  let whole = split ? raw.slice(0, last) : raw;
  const fraction = split ? raw.slice(last + 1) : '';
  if (split && whole.includes(mark)) return null;
  if (/[.,]/.test(whole)) {
    const secondary = parts.filter((part) => part.type === 'integer').at(-2)?.value.length;
    const valid =
      secondary === 2
        ? /^[1-9]\d?([.,])(?:\d{2}\1)*\d{3}$/
        : /^[1-9]\d{0,2}([.,])\d{3}(?:\1\d{3})*$/;
    if (!valid.test(whole)) return null;
    whole = whole.replace(/[.,]/g, '');
  }
  if (
    !/^\d*$/.test(whole) ||
    !/^\d*$/.test(fraction) ||
    !(whole || fraction) ||
    fraction.length > fractionDigits
  )
    return null;
  const units = Number(whole + fraction.padEnd(fractionDigits, '0'));
  if (!Number.isSafeInteger(units)) return null;
  const value = Number(whole + '.' + fraction);
  const [mantissa, exponent = '0'] = String(value).split('e');
  if (Number(`${mantissa}e${Number(exponent) + fractionDigits}`) !== units) return null;
  return negative && value ? -value : value;
}
