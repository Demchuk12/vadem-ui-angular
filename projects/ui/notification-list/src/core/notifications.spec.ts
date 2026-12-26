import {
  vdNotificationRows,
  vdNotificationTimestamp,
  vdUnreadCount,
  type VdNotificationItem,
} from './notifications';

describe('notification-list core', () => {
  it.each([
    [undefined, null],
    ['', null],
    ['2026-10-08', null],
    ['2026-10-08T09:30:00', null],
    ['not-a-date', null],
    ['2026-10-08T09:30:00Z', Date.parse('2026-10-08T09:30:00Z')],
    ['2026-10-08T12:30:00+03:00', Date.parse('2026-10-08T09:30:00Z')],
    ['2026-10-08T09:30:00.250Z', Date.parse('2026-10-08T09:30:00.250Z')],
    [new Date('2026-10-08T09:30:00Z'), Date.parse('2026-10-08T09:30:00Z')],
    [new Date('invalid'), null],
  ])('parses %s to %s', (input, expected) => {
    expect(vdNotificationTimestamp(input)).toBe(expected);
  });

  it('counts unread items and maps rows without mutating input', () => {
    const items: readonly VdNotificationItem[] = Object.freeze([
      Object.freeze({ id: '1', title: 'First', date: '2026-10-08T09:30:00Z' }),
      Object.freeze({ id: '2', title: 'Second', read: true }),
      Object.freeze({ id: '3', title: 'Third', read: false }),
    ]);

    expect(vdUnreadCount(items)).toBe(2);
    const rows = vdNotificationRows(items);
    const summary = rows.map((r) => ({
      id: r.item.id,
      unread: r.unread,
      hasTime: r.time !== null,
    }));
    expect(summary).toEqual([
      { id: '1', unread: true, hasTime: true },
      { id: '2', unread: false, hasTime: false },
      { id: '3', unread: true, hasTime: false },
    ]);
    expect(rows[0].item).toBe(items[0]);
  });
});
