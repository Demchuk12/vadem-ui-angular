import {
  VdScheduleEvent,
  VdScheduleResource,
  vdScheduleApplyChange,
  vdScheduleClock,
  vdScheduleDays,
  vdScheduleEdgeScroll,
  vdScheduleEventResource,
  vdScheduleForResource,
  vdScheduleHitTest,
  vdScheduleItems,
  vdScheduleLayout,
  vdScheduleMinutes,
  vdScheduleMove,
  vdScheduleNormalize,
  vdScheduleOnDay,
  vdScheduleResize,
  vdScheduleResourceColumns,
  vdScheduleSelectRange,
  vdScheduleSnap,
  vdScheduleStep,
  vdScheduleTouchBlockKind,
  vdScheduleValid,
} from './schedule';

const timed = (id: string, start: string, end: string) => ({ id, title: id, start, end });

describe('schedule core', () => {
  it('parses wall-clock times and validates events', () => {
    expect(vdScheduleMinutes('1970-01-02T01:30')).toBe(1440 + 90);
    expect(vdScheduleMinutes('2026-02-30T10:00')).toBeNull();
    expect(vdScheduleMinutes('2026-10-21T24:00')).toBeNull();
    expect(vdScheduleValid([timed('a', '2026-10-21T10:00', '2026-10-21T11:00')])).toBe(true);
    expect(vdScheduleValid([timed('a', '2026-10-21T10:00', '2026-10-21T10:00')])).toBe(false);
    expect(
      vdScheduleValid([
        timed('a', '2026-10-21T10:00', '2026-10-21T11:00'),
        timed('a', '2026-10-22T10:00', '2026-10-22T11:00'),
      ]),
    ).toBe(false);
    expect(
      vdScheduleValid([
        { id: 'x', title: 'x', start: '2026-10-21', end: '2026-10-20', allDay: true },
      ]),
    ).toBe(false);
  });

  it('normalizes timed events ending at midnight to the previous day', () => {
    const item = vdScheduleNormalize(timed('a', '2026-10-21T22:00', '2026-10-22T00:00'))!;
    expect(item.startDate).toBe('2026-10-21');
    expect(item.endDate).toBe('2026-10-21');
    const allDay = vdScheduleNormalize({
      id: 'b',
      title: 'b',
      start: '2026-10-21',
      end: '2026-10-23',
      allDay: true,
    })!;
    expect(allDay.endMin - allDay.startMin).toBe(3 * 1440);
  });

  it('finds events per day, all-day first', () => {
    const items = vdScheduleItems([
      timed('late', '2026-10-21T15:00', '2026-10-21T16:00'),
      { id: 'trip', title: 'trip', start: '2026-10-20', end: '2026-10-22', allDay: true },
      timed('night', '2026-10-21T23:00', '2026-10-22T01:00'),
    ]);
    expect(vdScheduleOnDay(items, '2026-10-21').map((i) => i.event.id)).toEqual([
      'trip',
      'late',
      'night',
    ]);
    expect(vdScheduleOnDay(items, '2026-10-22').map((i) => i.event.id)).toEqual(['trip', 'night']);
  });

  it('builds view ranges and steps between periods', () => {
    expect(vdScheduleDays('week', '2026-10-21', 1)[0]).toBe('2026-10-19');
    expect(vdScheduleDays('week', '2026-10-21', 0)[0]).toBe('2026-10-18');
    expect(vdScheduleDays('month', '2026-10-21', 1)).toHaveLength(42);
    expect(vdScheduleDays('agenda', '2026-10-21', 1, 3)).toEqual([
      '2026-10-21',
      '2026-10-22',
      '2026-10-23',
    ]);
    expect(vdScheduleStep('month', '2026-01-31', 1)).toBe('2026-02-28');
    expect(vdScheduleStep('week', '2026-10-21', -1)).toBe('2026-10-14');
  });

  it('lays out overlapping events in shared columns and clips to the visible hours', () => {
    const items = vdScheduleItems([
      timed('a', '2026-10-21T09:00', '2026-10-21T11:00'),
      timed('b', '2026-10-21T10:00', '2026-10-21T12:00'),
      timed('c', '2026-10-21T11:00', '2026-10-21T12:00'),
      timed('d', '2026-10-21T14:00', '2026-10-21T15:00'),
      timed('e', '2026-10-21T06:00', '2026-10-21T09:00'),
    ]);
    const layout = vdScheduleLayout(items, '2026-10-21', 8 * 60, 20 * 60);
    const by = Object.fromEntries(layout.map((p) => [p.item.event.id, p]));
    expect(by['a'].column).toBe(0);
    expect(by['b'].column).toBe(1);
    expect(by['c'].column).toBe(0);
    expect(by['a'].columns).toBe(2);
    expect(by['d'].columns).toBe(1);
    expect(by['e'].top).toBe(0);
    expect(by['e'].clippedStart).toBe(true);
    expect(by['d'].top).toBe(6 * 60);
  });

  it('moves, resizes and applies changes immutably', () => {
    const item = vdScheduleNormalize(timed('a', '2026-10-21T10:00', '2026-10-21T11:00'))!;
    expect(vdScheduleMove(item, 1440 + 30)).toEqual({
      id: 'a',
      start: '2026-10-22T10:30',
      end: '2026-10-22T11:30',
      allDay: false,
      kind: 'move',
    });
    expect(vdScheduleResize(item, item.startMin + 5, 15).end).toBe('2026-10-21T10:15');
    const allDay = vdScheduleNormalize({
      id: 'b',
      title: 'b',
      start: '2026-10-21',
      end: '2026-10-22',
      allDay: true,
    })!;
    expect(vdScheduleMove(allDay, -1440)).toMatchObject({ start: '2026-10-20', end: '2026-10-21' });
    expect(vdScheduleSnap(52, 15)).toBe(45);
    const events = [timed('a', '2026-10-21T10:00', '2026-10-21T11:00')];
    const next = vdScheduleApplyChange(events, vdScheduleMove(item, 60));
    expect(next[0].start).toBe('2026-10-21T11:00');
    expect(events[0].start).toBe('2026-10-21T10:00');
    expect(vdScheduleApplyChange(events, { ...vdScheduleMove(item, 0), id: 'zzz' })).toBe(events);
  });

  describe('resources validation and columns', () => {
    const validEvents = [timed('e1', '2026-10-21T09:00', '2026-10-21T10:00')];
    const cases: { name: string; resources: readonly VdScheduleResource[]; valid: boolean }[] = [
      { name: 'empty list', resources: [], valid: true },
      {
        name: 'unique non-empty ids',
        resources: [
          { id: 'r1', title: 'Olena' },
          { id: 'r2', title: 'Taras' },
        ],
        valid: true,
      },
      { name: 'empty id', resources: [{ id: '', title: 'Empty' }], valid: false },
      { name: 'whitespace id', resources: [{ id: '   ', title: 'Spaces' }], valid: false },
      {
        name: 'duplicate ids',
        resources: [
          { id: 'r1', title: 'One' },
          { id: 'r1', title: 'Two' },
        ],
        valid: false,
      },
    ];
    for (const tc of cases) {
      it(`validates resources: ${tc.name}`, () => {
        expect(vdScheduleValid(validEvents, tc.resources)).toBe(tc.valid);
      });
    }

    const resources: readonly VdScheduleResource[] = [
      { id: 'b', title: 'Room B' },
      { id: 'a', title: 'Room A' },
    ];
    const columnCases: {
      name: string;
      resources: readonly VdScheduleResource[];
      events: readonly VdScheduleEvent[];
      expectedIds: (string | null)[];
    }[] = [
      { name: 'no resources', resources: [], events: validEvents, expectedIds: [] },
      {
        name: 'all assigned keeps given order without unassigned',
        resources,
        events: [
          { ...timed('1', '2026-10-21T09:00', '2026-10-21T10:00'), resourceId: 'a' },
          { ...timed('2', '2026-10-21T10:00', '2026-10-21T11:00'), resourceId: 'b' },
        ],
        expectedIds: ['b', 'a'],
      },
      {
        name: 'missing resourceId adds unassigned last',
        resources,
        events: [
          { ...timed('1', '2026-10-21T09:00', '2026-10-21T10:00'), resourceId: 'a' },
          timed('2', '2026-10-21T10:00', '2026-10-21T11:00'),
        ],
        expectedIds: ['b', 'a', null],
      },
      {
        name: 'unknown resourceId adds unassigned last',
        resources,
        events: [{ ...timed('1', '2026-10-21T09:00', '2026-10-21T10:00'), resourceId: 'gone' }],
        expectedIds: ['b', 'a', null],
      },
    ];
    for (const tc of columnCases) {
      it(`builds resource columns: ${tc.name}`, () => {
        const items = vdScheduleItems(tc.events);
        const cols = vdScheduleResourceColumns(tc.resources, items, 'Unassigned');
        expect(cols.map((c) => c.id)).toEqual(tc.expectedIds);
        if (tc.expectedIds.includes(null)) {
          expect(cols.at(-1)?.title).toBe('Unassigned');
        }
      });
    }

    it('partitions items per resource and computes overlap independently', () => {
      const items = vdScheduleItems([
        { ...timed('e1', '2026-10-21T10:00', '2026-10-21T11:00'), resourceId: 'a' },
        { ...timed('e2', '2026-10-21T10:30', '2026-10-21T11:30'), resourceId: 'a' },
        { ...timed('e3', '2026-10-21T10:00', '2026-10-21T11:00'), resourceId: 'b' },
        timed('e4', '2026-10-21T10:00', '2026-10-21T11:00'),
      ]);
      const known = new Set(['a', 'b']);
      expect(vdScheduleEventResource(items[0].event, known)).toBe('a');
      expect(
        vdScheduleLayout(vdScheduleForResource(items, 'a', known), '2026-10-21')[0].columns,
      ).toBe(2);
      expect(
        vdScheduleLayout(vdScheduleForResource(items, 'b', known), '2026-10-21')[0].columns,
      ).toBe(1);
      expect(vdScheduleForResource(items, null, known).map((i) => i.event.id)).toEqual(['e4']);
    });
  });

  describe('applyChange with resourceId', () => {
    const base: readonly VdScheduleEvent[] = [
      { ...timed('a', '2026-10-21T10:00', '2026-10-21T11:00'), resourceId: 'r1' },
      timed('b', '2026-10-21T12:00', '2026-10-21T13:00'),
    ];
    const cases = [
      {
        name: 'without resourceId preserves existing resourceId',
        change: {
          id: 'a',
          start: '2026-10-21T11:00',
          end: '2026-10-21T12:00',
          allDay: false,
          kind: 'move' as const,
        },
        expectResource: 'r1',
        hasKey: true,
      },
      {
        name: 'string resourceId reassigns event',
        change: {
          id: 'a',
          start: '2026-10-21T10:00',
          end: '2026-10-21T11:00',
          allDay: false,
          kind: 'move' as const,
          resourceId: 'r2',
        },
        expectResource: 'r2',
        hasKey: true,
      },
      {
        name: 'null resourceId clears resourceId',
        change: {
          id: 'a',
          start: '2026-10-21T10:00',
          end: '2026-10-21T11:00',
          allDay: false,
          kind: 'move' as const,
          resourceId: null,
        },
        expectResource: undefined,
        hasKey: false,
      },
      {
        name: 'assigning previously unassigned event sets resourceId',
        change: {
          id: 'b',
          start: '2026-10-21T12:00',
          end: '2026-10-21T13:00',
          allDay: false,
          kind: 'move' as const,
          resourceId: 'r1',
        },
        expectResource: 'r1',
        hasKey: true,
      },
    ];
    for (const tc of cases) {
      it(tc.name, () => {
        const updated = vdScheduleApplyChange(base, tc.change);
        const found = updated.find((e) => e.id === tc.change.id)!;
        expect(found.resourceId).toBe(tc.expectResource);
        expect('resourceId' in found).toBe(tc.hasKey);
      });
    }
  });

  describe('hit testing', () => {
    const targets = [
      { date: '2026-10-21', resourceId: 'r1', rect: { left: 0, right: 100, top: 0, bottom: 240 } },
      {
        date: '2026-10-21',
        resourceId: null,
        rect: { left: 100, right: 200, top: 0, bottom: 240 },
      },
    ];
    const cases = [
      {
        name: 'first resource mid-day',
        x: 50,
        y: 120,
        checkY: false,
        date: '2026-10-21',
        res: 'r1',
        min: 720,
      },
      {
        name: 'unassigned column clamped top',
        x: 150,
        y: -20,
        checkY: false,
        date: '2026-10-21',
        res: null,
        min: 0,
      },
      {
        name: 'unassigned column clamped bottom',
        x: 150,
        y: 300,
        checkY: false,
        date: '2026-10-21',
        res: null,
        min: 1440,
      },
      {
        name: 'all-day cell inside bounds',
        x: 50,
        y: 50,
        checkY: true,
        date: '2026-10-21',
        res: 'r1',
        min: 0,
      },
      {
        name: 'all-day cell outside Y',
        x: 50,
        y: 300,
        checkY: true,
        date: null,
        res: undefined,
        min: 0,
      },
      { name: 'outside X', x: 250, y: 120, checkY: false, date: null, res: undefined, min: 0 },
    ];
    for (const tc of cases) {
      it(tc.name, () => {
        const hit = vdScheduleHitTest(tc.x, tc.y, targets, 0, 1440, tc.checkY);
        if (tc.date === null) {
          expect(hit).toBeNull();
        } else {
          expect(hit).toEqual({ date: tc.date, resourceId: tc.res, minute: tc.min });
        }
      });
    }
  });

  describe('range selection and clock formatting', () => {
    const cases = [
      {
        name: 'downward drag',
        anchor: 600,
        current: 690,
        from: 0,
        to: 1440,
        slot: 30,
        start: '10:00',
        end: '11:30',
      },
      {
        name: 'upward drag',
        anchor: 660,
        current: 570,
        from: 0,
        to: 1440,
        slot: 30,
        start: '09:30',
        end: '11:00',
      },
      {
        name: 'tiny movement keeps one slot',
        anchor: 610,
        current: 614,
        from: 0,
        to: 1440,
        slot: 30,
        start: '10:00',
        end: '10:30',
      },
      {
        name: 'crossing slightly above anchor selects previous slot',
        anchor: 600,
        current: 595,
        from: 0,
        to: 1440,
        slot: 30,
        start: '09:30',
        end: '10:00',
      },
      {
        name: 'end of day uses 24:00',
        anchor: 1410,
        current: 1500,
        from: 0,
        to: 1440,
        slot: 30,
        start: '23:30',
        end: '24:00',
      },
      {
        name: 'clamps to visible dayStartHour and dayEndHour',
        anchor: 540,
        current: 300,
        from: 480,
        to: 1080,
        slot: 30,
        start: '08:00',
        end: '09:00',
      },
      {
        name: 'clamps end to visible dayEndHour',
        anchor: 1020,
        current: 1300,
        from: 480,
        to: 1080,
        slot: 30,
        start: '17:00',
        end: '18:00',
      },
      {
        name: 'custom 15-minute slots',
        anchor: 605,
        current: 645,
        from: 0,
        to: 1440,
        slot: 15,
        start: '10:00',
        end: '10:45',
      },
    ];
    for (const tc of cases) {
      it(tc.name, () => {
        const range = vdScheduleSelectRange(tc.anchor, tc.current, tc.from, tc.to, tc.slot);
        expect(range.start).toBe(tc.start);
        expect(range.end).toBe(tc.end);
      });
    }
    it('formats boundary clock times', () => {
      expect(vdScheduleClock(0)).toBe('00:00');
      expect(vdScheduleClock(1440)).toBe('24:00');
    });
  });

  describe('touch move vs resize and edge scroll', () => {
    const touchCases = [
      {
        name: 'short block (<44px) at bottom edge stays move',
        top: 100,
        height: 22,
        y: 121,
        clipped: false,
        kind: 'move',
      },
      {
        name: '43px block at bottom edge stays move',
        top: 100,
        height: 43,
        y: 142,
        clipped: false,
        kind: 'move',
      },
      {
        name: '46px block at center moves',
        top: 100,
        height: 46,
        y: 123,
        clipped: false,
        kind: 'move',
      },
      {
        name: '46px block near bottom resizes',
        top: 100,
        height: 46,
        y: 140,
        clipped: false,
        kind: 'resize',
      },
      {
        name: '94px block within 44px of bottom resizes',
        top: 100,
        height: 94,
        y: 155,
        clipped: false,
        kind: 'resize',
      },
      {
        name: '94px block at center moves',
        top: 100,
        height: 94,
        y: 147,
        clipped: false,
        kind: 'move',
      },
      {
        name: 'clippedEnd tall block always moves',
        top: 100,
        height: 120,
        y: 215,
        clipped: true,
        kind: 'move',
      },
    ];
    for (const tc of touchCases) {
      it(tc.name, () => {
        expect(vdScheduleTouchBlockKind(tc.top, tc.height, tc.y, tc.clipped)).toBe(tc.kind);
      });
    }

    const bounds = { left: 0, right: 400, top: 0, bottom: 500 };
    const scrollCases = [
      { name: 'LTR near gutter scrolls left', x: 70, y: 250, rtl: false, dx: -1, dy: 0 },
      { name: 'LTR near right scrolls right', x: 370, y: 250, rtl: false, dx: 1, dy: 0 },
      { name: 'RTL near right gutter scrolls right', x: 330, y: 250, rtl: true, dx: 1, dy: 0 },
      { name: 'near sticky head scrolls up', x: 200, y: 90, rtl: false, dx: 0, dy: -1 },
      { name: 'near bottom scrolls down', x: 200, y: 470, rtl: false, dx: 0, dy: 1 },
      { name: 'middle stays still', x: 200, y: 250, rtl: false, dx: 0, dy: 0 },
    ];
    for (const tc of scrollCases) {
      it(`edge scroll: ${tc.name}`, () => {
        expect(
          vdScheduleEdgeScroll(tc.x, tc.y, bounds, {
            edge: 48,
            horizontal: true,
            vertical: true,
            insetTop: 60,
            insetStart: 56,
            rtl: tc.rtl,
          }),
        ).toEqual({ dx: tc.dx, dy: tc.dy });
      });
    }
  });
});
