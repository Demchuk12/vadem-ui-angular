import { vdFormatDate, vdParseIso } from '@vadem/ui/calendar';

export type Mode = 'month' | 'year';

export function periodIndex(value: string | null | undefined, mode: Mode): number | null {
  if (!value || !vdParseIso(value + (mode === 'month' ? '-01' : '-01-01'))) return null;
  return mode === 'year'
    ? Number(value)
    : Number(value.slice(0, 4)) * 12 + Number(value.slice(5)) - 1;
}

export function periodAt(index: number, mode: Mode): string {
  if (mode === 'year') return String(index).padStart(4, '0');
  return (
    String(Math.floor(index / 12)).padStart(4, '0') +
    '-' +
    String((index % 12) + 1).padStart(2, '0')
  );
}

export function periodLabel(value: string, mode: Mode, locale: string, short = false): string {
  return mode === 'year'
    ? value
    : vdFormatDate(
        value + '-01',
        locale,
        short
          ? { month: 'short', calendar: 'gregory' }
          : { month: 'long', year: 'numeric', calendar: 'gregory' },
      );
}

export function periodTarget(key: string, index: number, rtl: boolean): number | null {
  switch (key) {
    case 'ArrowLeft':
      return index + (rtl ? 1 : -1);
    case 'ArrowRight':
      return index + (rtl ? -1 : 1);
    case 'ArrowUp':
      return index - 3;
    case 'ArrowDown':
      return index + 3;
    case 'Home':
      return index - (index % 3);
    case 'End':
      return index - (index % 3) + 2;
    case 'PageUp':
      return index - 12;
    case 'PageDown':
      return index + 12;
    default:
      return null;
  }
}
