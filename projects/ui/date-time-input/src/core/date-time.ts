import { vdParseIso } from '@vadem/ui/calendar';
import { vdTimeAllowed } from '@vadem/ui/time-input';

export interface DateTime {
  date: string;
  time: string;
}

export function splitDateTime(value: string | null): DateTime | null {
  if (typeof value !== 'string') return null;
  const [date, time = '', ...extra] = value.split('T');
  return !extra.length && vdParseIso(date) && vdTimeAllowed(time) ? { date, time } : null;
}

export function timeBounds(date: string | null, min: DateTime | null, max: DateTime | null) {
  return { min: date === min?.date ? min.time : '', max: date === max?.date ? max.time : '' };
}

export function validPair(
  date: string | null,
  time: string,
  min: DateTime | null,
  max: DateTime | null,
  step: number,
): boolean {
  if (!date || !vdParseIso(date) || !time || (min && date < min.date) || (max && date > max.date))
    return false;
  const bounds = timeBounds(date, min, max);
  if (bounds.min && bounds.max && bounds.min > bounds.max) return false;
  return vdTimeAllowed(time, bounds.min, bounds.max, String(step));
}
