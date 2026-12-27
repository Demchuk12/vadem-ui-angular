import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vdLocaleEn, vdLocaleProvider } from '@vadem/ui/locale';
import {
  VdSchedule,
  VdScheduleEvent,
  VdScheduleResource,
  VdScheduleSlot,
  VdScheduleView,
} from '@vadem/ui/schedule';

@Component({
  imports: [VdSchedule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <vd-schedule
      locale="en-GB"
      date="2026-10-21"
      [events]="events()"
      [(view)]="view"
      (eventActivate)="opened.push($event.id)"
      (slotActivate)="slots.push($event)"
    />
  `,
})
class Host {
  readonly view = signal<VdScheduleView>('month');
  readonly events = signal<readonly VdScheduleEvent[]>([
    { id: 'a', title: 'Call', start: '2026-10-21T09:00', end: '2026-10-21T09:30' },
    { id: 'b', title: 'Fair', start: '2026-10-20', end: '2026-10-22', allDay: true },
  ]);
  readonly opened: string[] = [];
  readonly slots: VdScheduleSlot[] = [];
}

describe('VdSchedule', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return { fixture, root: fixture.nativeElement as HTMLElement };
  }

  it('keeps the named radio group in sync with the view model', () => {
    const { fixture, root } = setup();
    const group = root.querySelector('[role="radiogroup"]')!;
    expect(group.getAttribute('aria-label')).toBeTruthy();
    const [month, week] = group.querySelectorAll<HTMLInputElement>('input[type="radio"]');
    expect(month.checked).toBe(true);
    expect(week.name).toBe(month.name);
    week.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.view()).toBe('week');
    expect(week.checked).toBe(true);
    fixture.componentInstance.view.set('month');
    fixture.detectChanges();
    expect(month.checked).toBe(true);
    expect(week.checked).toBe(false);
  });

  it('hides the switch for a single view', () => {
    const fixture = TestBed.createComponent(VdSchedule);
    fixture.componentRef.setInput('views', ['month']);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="radiogroup"]')).toBeNull();
  });

  it('renders a 6-week month with Monday first for en-GB and labelled days', () => {
    const { root } = setup();
    expect(root.querySelectorAll('.vd-schedule__cell')).toHaveLength(42);
    expect(root.querySelector('th abbr')?.getAttribute('title')).toBe('Monday');
    const day = root.querySelector('[data-date="2026-10-21"] .vd-schedule__day')!;
    expect(day.getAttribute('aria-label')).toContain('2 events');
    expect(root.querySelectorAll('[data-date="2026-10-22"] .vd-schedule__event')).toHaveLength(1);
  });

  it('emits activation for events and empty month cells', () => {
    const { fixture, root } = setup();
    root.querySelector<HTMLButtonElement>('[data-date="2026-10-21"] .vd-schedule__event')!.click();
    expect(fixture.componentInstance.opened).toEqual(['b']);
    root.querySelector<HTMLElement>('[data-date="2026-10-23"]')!.click();
    expect(fixture.componentInstance.slots).toEqual([{ date: '2026-10-23', time: null }]);
  });

  it('lays out timed events in the week grid and all-day events in their row', () => {
    const { fixture, root } = setup();
    fixture.componentInstance.view.set('week');
    fixture.detectChanges();
    const block = root.querySelector<HTMLElement>('.vd-schedule__block')!;
    expect(block.style.getPropertyValue('--vd-schedule-top')).toBe('540');
    expect(block.style.getPropertyValue('--vd-schedule-span')).toBe('30');
    expect(root.querySelectorAll('.vd-schedule__allday-cell .vd-schedule__event')).toHaveLength(3);
  });

  it('shows the invalid state for malformed events', () => {
    const { fixture, root } = setup();
    fixture.componentInstance.events.set([{ id: 'x', title: 'x', start: 'soon', end: 'later' }]);
    fixture.detectChanges();
    expect(root.querySelector('vd-schedule')?.getAttribute('data-state')).toBe('invalid');
  });

  it('renders resource columns in day view only and includes resource titles in accessible names', () => {
    const fixture = TestBed.createComponent(VdSchedule);
    const resources: readonly VdScheduleResource[] = [
      { id: 'olena', title: 'Olena' },
      { id: 'room', title: 'Room A' },
    ];
    const events: readonly VdScheduleEvent[] = [
      {
        id: '1',
        title: 'Call',
        start: '2026-10-21T09:00',
        end: '2026-10-21T10:00',
        resourceId: 'olena',
      },
      {
        id: '2',
        title: 'Sync',
        start: '2026-10-21T09:00',
        end: '2026-10-21T10:00',
        resourceId: 'room',
      },
      { id: '3', title: 'Loose', start: '2026-10-21T11:00', end: '2026-10-21T12:00' },
    ];
    fixture.componentRef.setInput('locale', 'en-GB');
    fixture.componentRef.setInput('date', '2026-10-21');
    fixture.componentRef.setInput('now', '2026-10-21T10:00');
    fixture.componentRef.setInput('resources', resources);
    fixture.componentRef.setInput('events', events);
    fixture.componentRef.setInput('view', 'day');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const headers = Array.from(root.querySelectorAll('.vd-schedule__resource')).map((el) =>
      el.textContent?.trim(),
    );
    expect(headers).toEqual(['Olena', 'Room A', 'Unassigned']);
    expect(root.querySelectorAll('.vd-schedule__allday-cell')).toHaveLength(3);
    expect(root.querySelectorAll('.vd-schedule__now')).toHaveLength(3);
    expect(root.querySelectorAll('.vd-schedule__now[data-continuation]')).toHaveLength(2);

    const blocks = Array.from(root.querySelectorAll<HTMLElement>('.vd-schedule__block'));
    expect(blocks.every((b) => b.style.getPropertyValue('--vd-schedule-cols') === '1')).toBe(true);
    expect(blocks[0].getAttribute('aria-label')).toContain('Olena');
    expect(blocks[2].getAttribute('aria-label')).toContain('Unassigned');

    // Removing unassigned events removes the unassigned column.
    fixture.componentRef.setInput('events', events.slice(0, 2));
    fixture.detectChanges();
    expect(root.querySelectorAll('.vd-schedule__resource')).toHaveLength(2);

    // Week and agenda keep standard layout but include resource title in accessible name.
    fixture.componentRef.setInput('view', 'week');
    fixture.detectChanges();
    expect(root.querySelectorAll('.vd-schedule__resource')).toHaveLength(0);
    expect(root.querySelectorAll('.vd-schedule__column')).toHaveLength(7);
    expect(root.querySelector('.vd-schedule__block')?.getAttribute('aria-label')).toContain(
      'Olena',
    );

    fixture.componentRef.setInput('view', 'agenda');
    fixture.detectChanges();
    expect(root.querySelector('.vd-schedule__agenda-event')?.textContent).toContain('Olena');
  });

  it('emits resourceId on slotActivate only in resource day view and rejects duplicate resource IDs', () => {
    const fixture = TestBed.createComponent(VdSchedule);
    const slots: VdScheduleSlot[] = [];
    fixture.componentInstance.slotActivate.subscribe((s) => slots.push(s));
    fixture.componentRef.setInput('date', '2026-10-21');
    fixture.componentRef.setInput('view', 'day');
    fixture.componentRef.setInput('resources', [{ id: 'r1', title: 'Room 1' }]);
    fixture.componentRef.setInput('events', [
      { id: '1', title: 'Loose', start: '2026-10-21T09:00', end: '2026-10-21T10:00' },
    ]);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    root.querySelector<HTMLElement>('.vd-schedule__allday-cell[data-resource="r1"]')!.click();
    root.querySelector<HTMLElement>('.vd-schedule__allday-cell[data-unassigned]')!.click();
    expect(slots).toEqual([
      { date: '2026-10-21', time: null, resourceId: 'r1' },
      { date: '2026-10-21', time: null, resourceId: null },
    ]);

    fixture.componentRef.setInput('resources', [
      { id: 'dup', title: 'One' },
      { id: 'dup', title: 'Two' },
    ]);
    fixture.detectChanges();
    expect(root.getAttribute('data-state')).toBe('invalid');
  });

  it('lifts only after a still touch hold, and never selects a range from an event', () => {
    vi.useFakeTimers();
    try {
      const fixture = TestBed.createComponent(VdSchedule);
      fixture.componentRef.setInput('date', '2026-10-21');
      fixture.componentRef.setInput('view', 'day');
      fixture.componentRef.setInput('editable', false);
      fixture.componentRef.setInput('selectable', true);
      fixture.componentRef.setInput('events', [
        { id: '1', title: 'Call', start: '2026-10-21T09:00', end: '2026-10-21T10:00' },
      ]);
      const root = fixture.nativeElement as HTMLElement;
      fixture.detectChanges();
      const column = root.querySelector<HTMLElement>('.vd-schedule__column')!;
      const block = root.querySelector<HTMLElement>('.vd-schedule__block')!;
      column.setPointerCapture = () => undefined;
      const send = (target: HTMLElement, type: string, clientX: number) =>
        target.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            isPrimary: true,
            pointerId: 1,
            pointerType: 'touch',
            clientX,
          }),
        );
      const stateAfterHold = (target: HTMLElement, moveTo: number) => {
        send(target, 'pointerdown', 0);
        send(target, 'pointermove', moveTo);
        vi.advanceTimersByTime(400);
        fixture.detectChanges();
        const state = root.getAttribute('data-state');
        send(target, 'pointerup', moveTo);
        fixture.detectChanges();
        return state;
      };

      expect(stateAfterHold(column, 4)).toBe('selecting');
      expect(stateAfterHold(column, 12)).toBe('idle');
      expect(stateAfterHold(block, 0)).toBe('idle');
    } finally {
      vi.useRealTimers();
    }
  });

  it('falls back to English unassignedText when a custom locale omits it', () => {
    const scheduleWithoutUnassigned = { ...vdLocaleEn.schedule };
    delete scheduleWithoutUnassigned.unassignedText;
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        vdLocaleProvider({
          ...vdLocaleEn,
          code: 'fr',
          schedule: scheduleWithoutUnassigned,
        }),
      ],
    });
    const fixture = TestBed.createComponent(VdSchedule);
    fixture.componentRef.setInput('date', '2026-10-21');
    fixture.componentRef.setInput('view', 'day');
    fixture.componentRef.setInput('resources', [{ id: 'r1', title: 'Salle 1' }]);
    fixture.componentRef.setInput('events', [
      { id: '1', title: 'Libre', start: '2026-10-21T09:00', end: '2026-10-21T10:00' },
    ]);
    fixture.detectChanges();
    const headers = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.vd-schedule__resource'),
    ).map((el) => el.textContent?.trim());
    expect(headers).toEqual(['Salle 1', 'Unassigned']);
  });
});
