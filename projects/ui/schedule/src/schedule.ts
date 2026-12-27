import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  LOCALE_ID,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import { VdButton } from '@vadem/ui/button';
import {
  vdCalendarKey,
  vdFirstDayOfWeek,
  vdFormatDate,
  vdToday,
  vdWeekdayNames,
} from '@vadem/ui/calendar';
import { vdUniqueId } from '@vadem/ui/field';
import { VdIcon } from '@vadem/ui/icon';
import { vdTexts } from '@vadem/ui/locale';
import { VdSegment, VdSegmented } from '@vadem/ui/segmented';
import {
  VD_DAY_MINUTES,
  VdIsoDate,
  VdScheduleEvent,
  VdScheduleEventChange,
  VdScheduleHit,
  VdScheduleHitTarget,
  VdScheduleItem,
  VdSchedulePlacement,
  VdScheduleResource,
  VdScheduleSlotSelect,
  VdScheduleView,
  vdScheduleClock,
  vdScheduleDate,
  vdScheduleDays,
  vdScheduleForResource,
  vdScheduleHitTest,
  vdScheduleItems,
  vdScheduleLayout,
  vdScheduleMinutes,
  vdScheduleMove,
  vdScheduleOnDay,
  vdScheduleResize,
  vdScheduleResourceColumns,
  vdScheduleSnap,
  vdScheduleStep,
  vdScheduleTimeOfDay,
  vdScheduleValid,
} from './core/schedule';
import { SchedulePointer, SchedulePreview, ScheduleSelection } from './schedule-pointer';

/** A click on empty space: a day (month) or a day and snapped time (week/day). */
export interface VdScheduleSlot {
  readonly date: VdIsoDate;
  /** "HH:mm", or null for a whole day. */
  readonly time: string | null;
  /** Resource column when resources are in use; null for the unassigned column. */
  readonly resourceId?: string | null;
}

interface GridColumn<E extends VdScheduleEvent> {
  readonly key: string;
  readonly date: VdIsoDate;
  readonly resourceId?: string | null;
  readonly title: string;
  readonly allDay: readonly VdScheduleItem<E>[];
  readonly placements: readonly VdSchedulePlacement<E>[];
}

/**
 * Month, week, day and agenda views of application-owned events. The schedule never edits
 * `events`: dragging or resizing emits `eventChange` requests that the application applies
 * (for example with `vdScheduleApplyChange`). Spec: specs/schedule.md
 */
@Component({
  selector: 'vd-schedule',
  imports: [VdButton, VdIcon, VdSegmented, VdSegment],
  template: `
    <div class="vd-schedule__toolbar">
      <div class="vd-schedule__nav">
        <button vdButton size="sm" variant="secondary" type="button" (click)="goToday()">
          {{ t().todayText }}
        </button>
        <button
          vdButton
          size="sm"
          variant="ghost"
          iconOnly
          type="button"
          [attr.aria-label]="t().previousLabel"
          (click)="step(-1)"
        >
          <vd-icon name="chevron-left" />
        </button>
        <button
          vdButton
          size="sm"
          variant="ghost"
          iconOnly
          type="button"
          [attr.aria-label]="t().nextLabel"
          (click)="step(1)"
        >
          <vd-icon name="chevron-right" />
        </button>
        <p class="vd-schedule__title" aria-live="polite" tabindex="-1">
          <bdi>{{ title() }}</bdi>
        </p>
      </div>
      @if (views().length > 1) {
        <vd-segmented
          size="sm"
          class="vd-schedule__views"
          [attr.aria-label]="t().viewLabel"
          [value]="view()"
          (valueChange)="selectView($event)"
        >
          @for (option of views(); track option) {
            <vd-segment [value]="option">{{ viewText(option) }}</vd-segment>
          }
        </vd-segmented>
      }
    </div>

    @if (!valid()) {
      <p class="vd-schedule__invalid">{{ t().invalidText }}</p>
    } @else {
      @switch (view()) {
        @case ('month') {
          <table class="vd-schedule__month" [attr.aria-label]="regionLabel()">
            <thead>
              <tr>
                @for (name of weekdays(); track $index) {
                  <th scope="col">
                    <abbr [attr.title]="name.long">{{ name.short }}</abbr>
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              @for (week of weeks(); track week[0]) {
                <tr>
                  @for (day of week; track day) {
                    @let cell = month().get(day);
                    <td
                      class="vd-schedule__cell"
                      [attr.data-date]="day"
                      [attr.data-outside]="!sameMonth(day) ? '' : null"
                      [attr.data-today]="day === today() ? '' : null"
                      [attr.data-drop-target]="
                        preview()?.change?.start?.slice(0, 10) === day ? '' : null
                      "
                    >
                      <button
                        type="button"
                        class="vd-schedule__day"
                        [attr.tabindex]="day === focusDate() ? 0 : -1"
                        [attr.aria-label]="dayLabel(day, cell?.count ?? 0)"
                        [attr.aria-current]="day === today() ? 'date' : null"
                        (click)="openDay(day)"
                        (focus)="focusDate.set(day)"
                      >
                        <span class="vd-schedule__day-number">{{ dayNumber(day) }}</span>
                        @if (cell) {
                          <bdi class="vd-schedule__day-count" aria-hidden="true">
                            {{ eventCountFormat().format(cell.count) }}
                          </bdi>
                        }
                      </button>
                      @if (cell) {
                        <ul class="vd-schedule__chips" role="list">
                          @for (item of cell.visible; track item.event.id) {
                            <li>
                              <button
                                type="button"
                                class="vd-schedule__event"
                                [attr.tabindex]="day === focusDate() ? 0 : -1"
                                [attr.data-color]="item.event.color ?? 'accent'"
                                [attr.data-all-day]="item.allDay ? '' : null"
                                [attr.data-dragging]="draggingId() === item.event.id ? '' : null"
                                [attr.aria-label]="eventLabel(item)"
                                (click)="activate(item.event)"
                                (pointerdown)="pointer.startDrag($event, item, 'move')"
                              >
                                @if (!item.allDay && item.startDate === day) {
                                  <span class="vd-schedule__time">{{ time(item.startMin) }}</span>
                                }
                                <span class="vd-schedule__name">{{ item.event.title }}</span>
                              </button>
                            </li>
                          }
                          @if (cell.more) {
                            <li>
                              <button
                                type="button"
                                class="vd-schedule__more"
                                [attr.tabindex]="day === focusDate() ? 0 : -1"
                                (click)="openDay(day)"
                              >
                                {{ t().moreText(cell.more) }}
                              </button>
                            </li>
                          }
                        </ul>
                      }
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        }
        @case ('agenda') {
          <div class="vd-schedule__agenda" [attr.aria-label]="regionLabel()" role="region">
            @for (group of agenda(); track group.date; let g = $index) {
              <section
                class="vd-schedule__agenda-day"
                [attr.aria-labelledby]="baseId + '-agenda-' + g"
              >
                <p
                  class="vd-schedule__agenda-date"
                  [id]="baseId + '-agenda-' + g"
                  [attr.aria-current]="group.date === today() ? 'date' : null"
                >
                  <bdi>{{ longDate(group.date) }}</bdi>
                  @if (group.date === today()) {
                    <span class="vd-schedule__agenda-today">{{ t().todayText }}</span>
                  }
                </p>
                <ul class="vd-schedule__agenda-list" role="list">
                  @for (item of group.items; track item.event.id) {
                    <li>
                      <button
                        type="button"
                        class="vd-schedule__agenda-event"
                        [attr.data-color]="item.event.color ?? 'accent'"
                        (click)="activate(item.event)"
                      >
                        <span class="vd-schedule__name"
                          ><bdi>{{ item.event.title }}</bdi></span
                        >
                        <bdi
                          class="vd-schedule__agenda-time"
                          [dir]="item.allDay ? 'auto' : 'ltr'"
                          >{{ rangeText(item, group.date) }}</bdi
                        >
                        @if (hasResources()) {
                          <span class="vd-visually-hidden">, {{ resourceTitle(item.event) }}</span>
                        }
                      </button>
                    </li>
                  }
                </ul>
              </section>
            } @empty {
              <p class="vd-schedule__empty">{{ t().emptyText }}</p>
            }
          </div>
        }
        @default {
          <div
            class="vd-schedule__timegrid"
            [attr.data-view]="view()"
            [attr.data-resources]="hasResourceColumns() ? '' : null"
            [style.--vd-schedule-days]="columns().length"
            [attr.role]="frameScrolls() ? 'region' : null"
            [attr.tabindex]="frameScrolls() ? 0 : null"
            [attr.aria-label]="frameScrolls() ? regionLabel() : null"
          >
            <div class="vd-schedule__days-head">
              <div class="vd-schedule__head">
                <span class="vd-schedule__gutter"></span>
                @for (col of columns(); track col.key) {
                  @if (hasResourceColumns()) {
                    <div
                      class="vd-schedule__colhead vd-schedule__resource"
                      [attr.data-date]="col.date"
                      [attr.data-resource]="col.resourceId ?? null"
                      [attr.data-unassigned]="col.resourceId === null ? '' : null"
                    >
                      <bdi class="vd-schedule__resource-title">{{ col.title }}</bdi>
                    </div>
                  } @else {
                    <button
                      type="button"
                      class="vd-schedule__colhead"
                      [attr.data-date]="col.date"
                      [attr.data-today]="col.date === today() ? '' : null"
                      [attr.aria-label]="dayLabel(col.date)"
                      [attr.aria-current]="col.date === today() ? 'date' : null"
                      (click)="openDay(col.date)"
                    >
                      <span class="vd-schedule__weekday">{{ weekdayShort(col.date) }}</span>
                      <span class="vd-schedule__date">{{ dayNumber(col.date) }}</span>
                    </button>
                  }
                }
              </div>
              <div class="vd-schedule__allday">
                <span class="vd-schedule__gutter vd-schedule__allday-label">{{
                  t().allDayText
                }}</span>
                @for (col of columns(); track col.key) {
                  <div
                    class="vd-schedule__allday-cell"
                    [attr.data-date]="col.date"
                    [attr.data-resource]="col.resourceId ?? null"
                    [attr.data-unassigned]="col.resourceId === null ? '' : null"
                    [attr.data-drop-target]="isAllDayDropTarget(col) ? '' : null"
                  >
                    @for (item of col.allDay; track item.event.id) {
                      <button
                        type="button"
                        class="vd-schedule__event"
                        data-all-day
                        [attr.data-color]="item.event.color ?? 'accent'"
                        [attr.data-dragging]="draggingId() === item.event.id ? '' : null"
                        [attr.aria-label]="eventLabel(item)"
                        (click)="activate(item.event)"
                        (pointerdown)="pointer.startDrag($event, item, 'move')"
                      >
                        <span class="vd-schedule__name">{{ item.event.title }}</span>
                      </button>
                    }
                  </div>
                }
              </div>
            </div>
            <div
              class="vd-schedule__scroll"
              [attr.role]="frameScrolls() ? null : 'region'"
              [attr.tabindex]="frameScrolls() ? null : 0"
              [attr.aria-label]="frameScrolls() ? null : regionLabel()"
            >
              <div class="vd-schedule__grid" [style.--vd-schedule-hours]="hours().length">
                <div class="vd-schedule__hours" aria-hidden="true">
                  @for (hour of hours(); track hour) {
                    <span class="vd-schedule__hour">{{ hourLabel(hour) }}</span>
                  }
                </div>
                @for (col of columns(); track col.key; let first = $first) {
                  <div
                    class="vd-schedule__column"
                    [attr.data-date]="col.date"
                    [attr.data-resource]="col.resourceId ?? null"
                    [attr.data-unassigned]="col.resourceId === null ? '' : null"
                    [attr.data-today]="col.date === today() ? '' : null"
                    (pointerdown)="selectStart($event, col)"
                  >
                    @for (p of col.placements; track p.item.event.id) {
                      <button
                        type="button"
                        class="vd-schedule__block"
                        [attr.data-color]="p.item.event.color ?? 'accent'"
                        [attr.data-dragging]="draggingId() === p.item.event.id ? '' : null"
                        [attr.data-clipped-start]="p.clippedStart ? '' : null"
                        [attr.data-clipped-end]="p.clippedEnd ? '' : null"
                        [attr.data-short]="p.bottom - p.top < 45 ? '' : null"
                        [style.--vd-schedule-top]="p.top"
                        [style.--vd-schedule-span]="p.bottom - p.top"
                        [style.--vd-schedule-col]="p.column"
                        [style.--vd-schedule-cols]="p.columns"
                        [attr.aria-label]="eventLabel(p.item)"
                        (click)="activate(p.item.event)"
                        (pointerdown)="pointer.startDrag($event, p.item, 'move', p.clippedEnd)"
                      >
                        <span class="vd-schedule__name">{{ p.item.event.title }}</span>
                        <bdi class="vd-schedule__time" dir="ltr">{{
                          rangeText(p.item, col.date)
                        }}</bdi>
                        @if (editable() && !p.clippedEnd) {
                          <span
                            class="vd-schedule__resize"
                            aria-hidden="true"
                            (pointerdown)="pointer.startDrag($event, p.item, 'resize', false)"
                          ></span>
                        }
                      </button>
                    }
                    @if (ghost(col); as g) {
                      <span
                        class="vd-schedule__preview"
                        aria-hidden="true"
                        [style.--vd-schedule-top]="g.top"
                        [style.--vd-schedule-span]="g.span"
                      >
                        <bdi dir="ltr">{{ g.label }}</bdi>
                      </span>
                    }
                    @if (nowLine(col.date); as line) {
                      <span
                        class="vd-schedule__now"
                        aria-hidden="true"
                        [attr.data-continuation]="hasResourceColumns() && !first ? '' : null"
                        [style.--vd-schedule-top]="line"
                      ></span>
                    }
                  </div>
                }
              </div>
            </div>
          </div>
        }
      }
    }
    <p class="vd-visually-hidden" role="status" aria-atomic="true">
      @for (message of messages(); track message.serial) {
        <span>{{ message.text }}</span>
      }
    </p>
  `,
  host: {
    class: 'vd-schedule',
    '[attr.data-view]': 'view()',
    '[attr.data-selectable]': 'selectable() ? "" : null',
    '[attr.data-state]':
      '!valid() ? "invalid" : draggingId() ? "dragging" : selection() ? "selecting" : "idle"',
    '(keydown)': 'key($event)',
    '(click)': 'emptyClick($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class VdSchedule<E extends VdScheduleEvent = VdScheduleEvent> {
  readonly events = input<readonly E[]>([]);
  /** Experimental: resource columns (people, rooms) shown in the day view. */
  readonly resources = input<readonly VdScheduleResource[]>([]);
  readonly view = model<VdScheduleView>('month');
  /** Any date inside the shown period ("YYYY-MM-DD"). Defaults to today. */
  readonly date = model<VdIsoDate>(vdToday());
  readonly views = input<readonly VdScheduleView[]>(['month', 'week', 'day', 'agenda']);
  /** BCP 47 locale for names, week start, dates and times. Defaults to the app's LOCALE_ID. */
  readonly locale = input<string>(inject(LOCALE_ID));
  /** 0 = Sunday ... 6 = Saturday. Defaults to the locale's week start. */
  readonly firstDayOfWeek = input<number | undefined>(undefined);
  /** Visible hours in week/day views. */
  readonly dayStartHour = input(0, { transform: numberAttribute });
  readonly dayEndHour = input(24, { transform: numberAttribute });
  /** Hour scrolled into view when a week/day view appears. */
  readonly scrollToHour = input(8, { transform: numberAttribute });
  /** Snapping step for dragging, resizing and empty-slot clicks, in minutes. */
  readonly slotMinutes = input(30, { transform: numberAttribute });
  readonly maxEventsPerDay = input(3, { transform: numberAttribute });
  readonly agendaDays = input(14, { transform: numberAttribute });
  /** Current local time "YYYY-MM-DDTHH:mm" for the now line; omit to hide it. */
  readonly now = input<string | null>(null);
  /** Allows dragging and resizing (pointer). Activation and slot clicks always work. */
  readonly editable = input(true, { transform: booleanAttribute });
  /** Experimental: allows dragging on empty time in week/day views to emit `slotSelect`. */
  readonly selectable = input(false, { transform: booleanAttribute });

  readonly label = input<string>();
  readonly todayText = input<string>();
  readonly previousLabel = input<string>();
  readonly nextLabel = input<string>();
  readonly viewLabel = input<string>();
  readonly monthText = input<string>();
  readonly weekText = input<string>();
  readonly dayText = input<string>();
  readonly agendaText = input<string>();
  readonly allDayText = input<string>();
  readonly emptyText = input<string>();
  readonly invalidText = input<string>();
  readonly unassignedText = input<string>();
  readonly moreText = input<(count: number) => string>();
  readonly eventsText = input<(count: number) => string>();
  readonly changedText = input<(title: string, when: string) => string>();
  readonly canceledText = input<(title: string) => string>();

  /** An event was clicked or activated with the keyboard (open it, edit it...). */
  readonly eventActivate = output<E>();
  /** Empty space was clicked (create an event there). */
  readonly slotActivate = output<VdScheduleSlot>();
  /** Experimental: empty time in week/day was dragged to select a range. */
  readonly slotSelect = output<VdScheduleSlotSelect>();
  /** A drag or resize asks to change an event's time or resource. Apply it to `events` or ignore it. */
  readonly eventChange = output<VdScheduleEventChange>();

  protected readonly t = vdTexts('schedule', {
    label: this.label,
    todayText: this.todayText,
    previousLabel: this.previousLabel,
    nextLabel: this.nextLabel,
    viewLabel: this.viewLabel,
    monthText: this.monthText,
    weekText: this.weekText,
    dayText: this.dayText,
    agendaText: this.agendaText,
    allDayText: this.allDayText,
    emptyText: this.emptyText,
    invalidText: this.invalidText,
    unassignedText: this.unassignedText,
    moreText: this.moreText,
    eventsText: this.eventsText,
    changedText: this.changedText,
    canceledText: this.canceledText,
  });

  protected readonly baseId = vdUniqueId('vd-schedule');
  protected readonly today = computed(() => this.now()?.slice(0, 10) ?? vdToday());
  protected readonly valid = computed(() => vdScheduleValid(this.events(), this.resources()));
  protected readonly items = computed(() => (this.valid() ? vdScheduleItems(this.events()) : []));
  protected readonly hasResources = computed(() => this.resources().length > 0);
  protected readonly hasResourceColumns = computed(
    () => this.view() === 'day' && this.hasResources(),
  );
  private readonly resourceMap = computed(
    () => new Map(this.resources().map((r) => [r.id, r.title])),
  );
  protected readonly firstDay = computed(
    () => this.firstDayOfWeek() ?? vdFirstDayOfWeek(this.locale()),
  );
  protected readonly days = computed(() =>
    vdScheduleDays(this.view(), this.date(), this.firstDay(), this.agendaDays()),
  );
  protected readonly weeks = computed(() => {
    const days = this.days();
    return Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));
  });
  protected readonly weekdays = computed(() => {
    const short = vdWeekdayNames(this.locale(), this.firstDay(), 'short');
    const long = vdWeekdayNames(this.locale(), this.firstDay(), 'long');
    return short.map((s, i) => ({ short: s, long: long[i] }));
  });
  protected readonly hours = computed(() => {
    const from = Math.max(0, Math.min(23, this.dayStartHour()));
    const to = Math.max(from + 1, Math.min(24, this.dayEndHour()));
    return Array.from({ length: to - from }, (_, i) => from + i);
  });
  protected readonly eventCountFormat = computed(() => new Intl.NumberFormat(this.locale()));

  /** Month cells: total count, visible events and overflow per day. */
  protected readonly month = computed(() => {
    const map = new Map<VdIsoDate, { count: number; visible: VdScheduleItem<E>[]; more: number }>();
    if (this.view() !== 'month') return map;
    const max = Math.max(1, this.maxEventsPerDay());
    for (const day of this.days()) {
      const all = vdScheduleOnDay(this.items(), day);
      if (!all.length) continue;
      const visible = all.length > max ? all.slice(0, max - 1) : all;
      map.set(day, { count: all.length, visible, more: all.length - visible.length });
    }
    return map;
  });

  protected readonly columns = computed<readonly GridColumn<E>[]>(() => {
    const view = this.view();
    if (view === 'month' || view === 'agenda') return [];
    const days = this.days();
    const from = this.hours()[0] * 60;
    const to = (this.hours().at(-1)! + 1) * 60;
    if (this.hasResourceColumns()) {
      const day = days[0];
      const dayItems = vdScheduleOnDay(this.items(), day);
      const cols = vdScheduleResourceColumns(this.resources(), dayItems, this.t().unassignedText);
      const known = new Set(this.resourceMap().keys());
      return cols.map((col) => {
        const items = vdScheduleForResource(dayItems, col.id, known);
        return {
          key: col.id === null ? '__unassigned__' : `r:${col.id}`,
          date: day,
          resourceId: col.id,
          title: col.title,
          allDay: items.filter((i) => i.allDay),
          placements: vdScheduleLayout(items, day, from, to),
        };
      });
    }
    return days.map((day) => {
      const dayItems = vdScheduleOnDay(this.items(), day);
      return {
        key: day,
        date: day,
        title: '',
        allDay: dayItems.filter((i) => i.allDay),
        placements: vdScheduleLayout(dayItems, day, from, to),
      };
    });
  });

  protected readonly agenda = computed(() =>
    this.days()
      .map((date) => ({ date, items: vdScheduleOnDay(this.items(), date) }))
      .filter((group) => group.items.length),
  );
  protected readonly regionLabel = computed(() => `${this.t().label}, ${this.title()}`);
  protected readonly title = computed(() => {
    const days = this.days(),
      locale = this.locale();
    switch (this.view()) {
      case 'month':
        return vdFormatDate(this.date(), locale, { month: 'long', year: 'numeric' });
      case 'day':
        return this.longDate(this.date());
      default: {
        const format = new Intl.DateTimeFormat(locale, {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        });
        return format.formatRange(new Date(days[0]), new Date(days.at(-1)!));
      }
    }
  });

  protected readonly weekOverflow = signal(false);
  protected readonly frameScrolls = computed(
    () => this.weekOverflow() || this.hasResourceColumns(),
  );
  protected readonly focusDate = signal<VdIsoDate>(this.date());
  protected readonly draggingId = signal<string | null>(null);
  protected readonly preview = signal<SchedulePreview | null>(null);
  protected readonly selection = signal<ScheduleSelection | null>(null);
  protected readonly messages = signal<readonly { serial: number; text: string }[]>([]);

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly pointer = new SchedulePointer<E>({
    host: this.host,
    view: this.view,
    date: this.date,
    events: this.events,
    resources: this.resources,
    editable: this.editable,
    selectable: this.selectable,
    valid: this.valid,
    frameScrolls: this.frameScrolls,
    visibleMinutes: () => [this.hours()[0] * 60, (this.hours().at(-1)! + 1) * 60],
    slot: () => this.slot(),
    pointAt: (x, y, allDay) => this.pointAt(x, y, allDay),
    minuteAt: (column, y) => this.minuteAt(column, y),
    changeAt: (item, kind, origin, x, y) => this.changeAt(item, kind, origin, x, y),
    setDragging: (id) => this.draggingId.set(id),
    setPreview: (pv) => this.preview.set(pv),
    setSelection: (sel) => this.selection.set(sel),
    onEventChange: (item, change) => {
      this.announce(this.t().changedText(item.event.title, this.whenText(change)));
      this.eventChange.emit(change);
    },
    onCancelDrag: (item) => this.announce(this.t().canceledText(item.event.title)),
    onSlotSelect: (sel) => this.slotSelect.emit(sel),
  });

  private focusAfterNavigation = false;
  private serial = 0;
  private scrolledView: string | null = null;
  private scrolledFrame = false;

  constructor() {
    // Keep the roving day inside the shown month.
    effect(() => {
      const days = this.days();
      const focus = this.focusDate();
      if (this.view() === 'month' && !days.includes(focus)) {
        this.focusDate.set(days.includes(this.date()) ? this.date() : days[7]);
      }
    });
    effect(() => {
      this.events();
      this.resources();
      this.editable();
      this.selectable();
      this.view();
      this.date();
      this.pointer.sync();
    });
    afterRenderEffect(() => {
      const focus = this.focusDate();
      const view = this.view();
      if (!this.focusAfterNavigation) return;
      this.focusAfterNavigation = false;
      const target =
        view === 'month'
          ? `.vd-schedule__cell[data-date="${focus}"] .vd-schedule__day`
          : '.vd-schedule__title';
      this.host.querySelector<HTMLElement>(target)?.focus();
    });
    afterRenderEffect(() => {
      this.alignTimeGrid();
    });
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => this.pointer.finish(false));
    afterNextRender(() => {
      const Observer = this.host.ownerDocument.defaultView?.ResizeObserver;
      if (Observer) {
        const observer = new Observer(() => this.alignTimeGrid());
        observer.observe(this.host);
        destroyRef.onDestroy(() => observer.disconnect());
      }
      destroyRef.onDestroy(this.pointer.attach());
    });
  }

  // ------------------------------------------------------------------ navigation

  protected goToday(): void {
    this.date.set(this.today());
    this.focusDate.set(this.today());
  }

  protected step(direction: 1 | -1): void {
    const next = vdScheduleStep(this.view(), this.date(), direction, this.agendaDays());
    this.date.set(next);
    this.focusDate.set(next);
  }

  protected openDay(date: VdIsoDate): void {
    this.date.set(date);
    this.focusDate.set(date);
    if (this.view() !== 'day' && this.views().includes('day')) {
      this.focusAfterNavigation = true;
      this.view.set('day');
    }
  }

  /** Set the scroll position once per period or when the scroll container changes. */
  private alignTimeGrid(): void {
    const view = this.view();
    const grid = this.host.querySelector<HTMLElement>('.vd-schedule__grid');
    const frame = this.host.querySelector<HTMLElement>('.vd-schedule__timegrid');
    const compact = view === 'week' && !!frame && frame.scrollWidth > frame.clientWidth;
    this.weekOverflow.set(compact);
    const onFrame = compact || this.hasResourceColumns();

    const key = view + this.days()[0] + (this.hasResourceColumns() ? ':r' : '');
    if (this.scrolledView === key && this.scrolledFrame === onFrame) return;
    this.scrolledView = key;
    this.scrolledFrame = onFrame;
    if (!frame || !grid) return;

    const scroller = onFrame ? frame : frame.querySelector<HTMLElement>('.vd-schedule__scroll');
    if (!scroller) return;
    const hours = this.hours();
    const offset = Math.max(0, this.scrollToHour() - hours[0]);
    const hourHeight = grid.scrollHeight / hours.length;
    const hourLabel = grid.querySelector<HTMLElement>('.vd-schedule__hour');
    const viewStyle = hourLabel
      ? this.host.ownerDocument.defaultView?.getComputedStyle(hourLabel)
      : null;
    const lineHeight = viewStyle ? parseFloat(viewStyle.lineHeight) : NaN;
    const clearance =
      offset > 0
        ? Math.min(hourHeight / 2, Math.ceil(Number.isFinite(lineHeight) ? lineHeight : 16))
        : 0;
    scroller.scrollTop = Math.max(0, hourHeight * offset - clearance);

    if (compact) {
      const day = Array.from(frame.querySelectorAll<HTMLElement>('.vd-schedule__colhead')).find(
        (element) => element.dataset['date'] === this.date(),
      );
      const gutter =
        frame.querySelector('.vd-schedule__gutter')?.getBoundingClientRect().width ?? 0;
      if (day) {
        const bounds = frame.getBoundingClientRect();
        const column = day.getBoundingClientRect();
        const rtl =
          this.host.ownerDocument.defaultView?.getComputedStyle(frame).direction === 'rtl';
        const center = (bounds.left + bounds.right + (rtl ? -gutter : gutter)) / 2;
        frame.scrollLeft += (column.left + column.right) / 2 - center;
      }
    }
  }

  private monthKey(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    if (!target.classList.contains('vd-schedule__day')) return;
    const rtl =
      this.host.ownerDocument.defaultView?.getComputedStyle(this.host).direction === 'rtl';
    const next = vdCalendarKey(event.key, this.focusDate(), {
      firstDay: this.firstDay(),
      rtl,
      shift: event.shiftKey,
    });
    if (!next) return;
    event.preventDefault();
    if (!this.days().includes(next)) this.date.set(next);
    this.focusDate.set(next);
    this.focusAfterNavigation = true;
  }

  // ---------------------------------------------------------------- activation

  protected activate(event: E): void {
    this.eventActivate.emit(event);
  }

  protected selectStart(event: PointerEvent, col: GridColumn<E>): void {
    this.pointer.startSelect(event, event.currentTarget as HTMLElement, col.date, col.resourceId);
  }

  /**
   * Pointer convenience on empty space (keyboard users create events with the application's own
   * controls): a month cell or all-day cell gives a day, a time-grid column a snapped time.
   */
  protected emptyClick(event: MouseEvent): void {
    if (!this.valid()) return;
    const target = event.target as Element;
    if (target.closest('button')) return;
    const cell = target.closest<HTMLElement>('.vd-schedule__cell, .vd-schedule__allday-cell');
    if (cell) {
      const resourceId = this.resourceAttr(cell);
      const slot: VdScheduleSlot = { date: cell.dataset['date']!, time: null };
      this.slotActivate.emit(resourceId !== undefined ? { ...slot, resourceId } : slot);
      return;
    }
    const column = target.closest<HTMLElement>('.vd-schedule__column');
    if (column) this.slotClick(event, column);
  }

  private slotClick(event: MouseEvent, column: HTMLElement): void {
    const minute = this.minuteAt(column, event.clientY);
    const snapped = Math.min(
      VD_DAY_MINUTES - this.slot(),
      Math.floor(minute / this.slot()) * this.slot(),
    );
    const resourceId = this.resourceAttr(column);
    const slot: VdScheduleSlot = { date: column.dataset['date']!, time: vdScheduleClock(snapped) };
    this.slotActivate.emit(resourceId !== undefined ? { ...slot, resourceId } : slot);
  }

  protected key(event: KeyboardEvent): void {
    if (this.pointer.key(event)) return;
    if (this.view() === 'month') this.monthKey(event);
  }

  // ---------------------------------------------------------------- hit testing

  /** The change a pointer position asks for, or null when it changes nothing. */
  private changeAt(
    item: VdScheduleItem<E>,
    kind: 'move' | 'resize',
    origin: VdScheduleHit | null,
    x: number,
    y: number,
  ): VdScheduleEventChange | null {
    const point = this.pointAt(x, y, item.allDay);
    if (!point || !origin) return null;
    const dayDelta =
      (vdScheduleMinutes(point.date)! - vdScheduleMinutes(origin.date)!) / VD_DAY_MINUTES;
    let change: VdScheduleEventChange;
    if (kind === 'resize') {
      const end = vdScheduleMinutes(point.date)! + vdScheduleSnap(point.minute, this.slot());
      change = vdScheduleResize(item, end, this.slot());
    } else if (item.allDay || this.view() === 'month') {
      change = vdScheduleMove(item, dayDelta * VD_DAY_MINUTES);
    } else {
      const minutes = vdScheduleSnap(point.minute - origin.minute, this.slot());
      change = vdScheduleMove(item, dayDelta * VD_DAY_MINUTES + minutes);
    }
    if (origin.resourceId !== undefined) {
      const targetResource = kind === 'resize' ? origin.resourceId : (point.resourceId ?? null);
      change = { ...change, resourceId: targetResource };
      return change.start === item.event.start &&
        change.end === item.event.end &&
        targetResource === origin.resourceId
        ? null
        : change;
    }
    return change.start === item.event.start && change.end === item.event.end ? null : change;
  }

  /** Date (and resource / minute in time grids) under a viewport point. */
  private pointAt(x: number, y: number, allDay: boolean): VdScheduleHit | null {
    const view = this.view();
    const selector =
      view === 'month'
        ? '.vd-schedule__cell[data-date]'
        : allDay
          ? '.vd-schedule__allday-cell[data-date]'
          : '.vd-schedule__column[data-date]';
    let clipLeft = -Infinity;
    let clipRight = Infinity;
    if (view !== 'month' && this.frameScrolls()) {
      const frame = this.host.querySelector<HTMLElement>('.vd-schedule__timegrid');
      if (frame) {
        const fb = frame.getBoundingClientRect();
        const gutter =
          frame.querySelector('.vd-schedule__gutter')?.getBoundingClientRect().width ?? 0;
        const rtl =
          this.host.ownerDocument.defaultView?.getComputedStyle(frame).direction === 'rtl';
        clipLeft = fb.left + (rtl ? 0 : gutter);
        clipRight = fb.right - (rtl ? gutter : 0);
      }
    }
    const targets: VdScheduleHitTarget[] = [];
    for (const el of Array.from(this.host.querySelectorAll<HTMLElement>(selector))) {
      const r = el.getBoundingClientRect();
      const left = Math.max(r.left, clipLeft);
      const right = Math.min(r.right, clipRight);
      if (right <= left) continue;
      const resourceId = this.resourceAttr(el);
      const rect = { left, right, top: r.top, bottom: r.bottom };
      targets.push(
        resourceId !== undefined
          ? { date: el.dataset['date']!, resourceId, rect }
          : { date: el.dataset['date']!, rect },
      );
    }
    const from = this.hours()[0] * 60;
    const to = (this.hours().at(-1)! + 1) * 60;
    return vdScheduleHitTest(x, y, targets, from, to, allDay || view === 'month');
  }

  /** Minute of the day for a y position inside a time-grid column. */
  private minuteAt(column: HTMLElement, y: number): number {
    const r = column.getBoundingClientRect();
    const from = this.hours()[0] * 60;
    const span = this.hours().length * 60;
    const ratio = r.height > 0 ? Math.max(0, Math.min(1, (y - r.top) / r.height)) : 0;
    return from + ratio * span;
  }

  private resourceAttr(el: HTMLElement): string | null | undefined {
    if (el.hasAttribute('data-resource')) return el.getAttribute('data-resource')!;
    if (el.hasAttribute('data-unassigned')) return null;
    return undefined;
  }

  protected isAllDayDropTarget(col: GridColumn<E>): boolean {
    const pv = this.preview();
    if (!pv || !pv.item.allDay || pv.change.start !== col.date) return false;
    return this.hasResourceColumns() ? pv.change.resourceId === col.resourceId : true;
  }

  /** Dashed preview inside a time-grid column (for event drag/resize or range selection). */
  protected ghost(col: GridColumn<E>): { top: number; span: number; label: string } | null {
    const from = this.hours()[0] * 60;
    const to = (this.hours().at(-1)! + 1) * 60;
    const sel = this.selection();
    if (sel && sel.date === col.date && sel.resourceId === col.resourceId) {
      return {
        top: sel.range.startMin - from,
        span: sel.range.endMin - sel.range.startMin,
        label: `${this.time(sel.range.startMin)} – ${this.endTime(sel.range.endMin)}`,
      };
    }
    const pv = this.preview();
    if (!pv || pv.change.allDay || this.view() === 'month') return null;
    if (this.hasResourceColumns() && pv.change.resourceId !== col.resourceId) return null;
    const start = vdScheduleMinutes(pv.change.start)!,
      end = vdScheduleMinutes(pv.change.end)!;
    const dayStart = vdScheduleMinutes(col.date)!;
    const visFrom = dayStart + from,
      visTo = dayStart + to;
    if (end <= visFrom || start >= visTo) return null;
    const top = Math.max(start, visFrom) - visFrom;
    return { top, span: Math.min(end, visTo) - visFrom - top, label: this.time(start) };
  }

  protected nowLine(day: VdIsoDate): number | null {
    const now = this.now();
    if (!now || now.slice(0, 10) !== day) return null;
    const minute = vdScheduleMinutes(now);
    if (minute === null) return null;
    const offset = vdScheduleTimeOfDay(minute) - this.hours()[0] * 60;
    return offset >= 0 && offset <= this.hours().length * 60 ? offset : null;
  }

  // ---------------------------------------------------------------- formatting

  protected selectView(value: string | null): void {
    const view = this.views().find((option) => option === value);
    if (view) this.view.set(view);
  }

  protected viewText(view: VdScheduleView): string {
    const t = this.t();
    return { month: t.monthText, week: t.weekText, day: t.dayText, agenda: t.agendaText }[view];
  }

  protected sameMonth(day: VdIsoDate): boolean {
    return day.slice(0, 7) === this.date().slice(0, 7);
  }

  protected dayNumber(day: VdIsoDate): string {
    return vdFormatDate(day, this.locale(), { day: 'numeric' });
  }

  protected weekdayShort(day: VdIsoDate): string {
    return vdFormatDate(day, this.locale(), { weekday: 'short' });
  }

  protected longDate(day: VdIsoDate): string {
    return vdFormatDate(day, this.locale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  protected dayLabel(day: VdIsoDate, count = vdScheduleOnDay(this.items(), day).length): string {
    return `${this.longDate(day)}, ${this.t().eventsText(count)}`;
  }

  protected time(minutes: number): string {
    return new Intl.DateTimeFormat(this.locale(), {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'UTC',
    }).format(new Date(minutes * 60000));
  }

  private endTime(minutes: number): string {
    return minutes === VD_DAY_MINUTES ? '24:00' : this.time(minutes);
  }

  protected hourLabel(hour: number): string {
    return new Intl.DateTimeFormat(this.locale(), { hour: 'numeric', timeZone: 'UTC' }).format(
      new Date(Date.UTC(2026, 0, 1, hour)),
    );
  }

  /** Time range shown for an event on a given day ("All day" for all-day events). */
  protected rangeText(item: VdScheduleItem, day: VdIsoDate): string {
    if (item.allDay) return this.t().allDayText;
    const start = item.startDate === day ? this.time(item.startMin) : '…';
    const end = vdScheduleDate(item.endMin - 1) === day ? this.time(item.endMin) : '…';
    return `${start} – ${end}`;
  }

  protected resourceTitle(event: VdScheduleEvent): string {
    return (
      (event.resourceId && this.resourceMap().get(event.resourceId)) || this.t().unassignedText
    );
  }

  protected eventLabel(item: VdScheduleItem): string {
    const date = this.longDate(item.startDate);
    let label: string;
    if (item.allDay) {
      const last = item.endDate !== item.startDate ? ` – ${this.longDate(item.endDate)}` : '';
      label = `${item.event.title}, ${date}${last}, ${this.t().allDayText}`;
    } else {
      const end =
        item.endDate !== item.startDate
          ? `${this.longDate(item.endDate)} ${this.time(item.endMin)}`
          : this.time(item.endMin);
      label = `${item.event.title}, ${date}, ${this.time(item.startMin)} – ${end}`;
    }
    return this.hasResources() ? `${label}, ${this.resourceTitle(item.event)}` : label;
  }

  private whenText(change: VdScheduleEventChange): string {
    const base = change.allDay
      ? this.longDate(change.start)
      : `${this.longDate(change.start.slice(0, 10))}, ${this.time(vdScheduleMinutes(change.start)!)}`;
    if (change.resourceId === undefined) return base;
    const resource =
      change.resourceId === null
        ? this.t().unassignedText
        : (this.resourceMap().get(change.resourceId) ?? this.t().unassignedText);
    return `${base}, ${resource}`;
  }

  private slot(): number {
    return Math.max(5, Math.min(120, this.slotMinutes()));
  }

  private announce(text: string): void {
    this.messages.set([{ serial: ++this.serial, text }]);
  }
}
