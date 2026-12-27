export interface VdNotificationItem {
  readonly id: string;
  readonly title: string;
  readonly text?: string;
  readonly date?: string | Date;
  readonly read?: boolean;
  readonly href?: string;
}

export interface VdNotificationReadChange {
  readonly id: string;
  readonly read: boolean;
}

export interface VdNotificationRow {
  readonly item: VdNotificationItem;
  readonly unread: boolean;
  readonly time: number | null;
}

const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/i;

/** Parses a Date or ISO timestamp with an explicit zone to epoch milliseconds. */
export function vdNotificationTimestamp(date: string | Date | undefined): number | null {
  if (date == null) return null;
  if (date instanceof Date) {
    const ms = date.getTime();
    return Number.isSafeInteger(ms) ? ms : null;
  }
  const trimmed = date.trim();
  if (!ISO_WITH_ZONE.test(trimmed)) return null;
  const ms = Date.parse(trimmed);
  return Number.isSafeInteger(ms) ? ms : null;
}

export function vdUnreadCount(items: readonly VdNotificationItem[]): number {
  let count = 0;
  for (const item of items) {
    if (!item.read) count++;
  }
  return count;
}

export function vdNotificationRows(
  items: readonly VdNotificationItem[],
): readonly VdNotificationRow[] {
  return items.map((item) => ({
    item,
    unread: !item.read,
    time: vdNotificationTimestamp(item.date),
  }));
}
