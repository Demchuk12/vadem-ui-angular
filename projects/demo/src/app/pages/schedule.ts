import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VdButton } from '@vadem/ui/button';
import { VdDatePicker, type VdIsoDate } from '@vadem/ui/calendar';
import { VD_DIALOG } from '@vadem/ui/dialog';
import { VdChoice, VdField } from '@vadem/ui/field';
import { VdInput } from '@vadem/ui/input';
import { vdLocaleUk } from '@vadem/ui/locale';
import {
  VdSchedule,
  VdScheduleEvent,
  VdScheduleEventChange,
  VdScheduleResource,
  VdScheduleSlot,
  VdScheduleSlotSelect,
  VdScheduleView,
  vdScheduleApplyChange,
} from '@vadem/ui/schedule';
import { VdOption, VdSelect } from '@vadem/ui/select';
import { VdSwitch } from '@vadem/ui/switch';
import { VdTimeInput } from '@vadem/ui/time-input';
import { VdToaster } from '@vadem/ui/toast';
import { workshopChoice } from './workshop-properties';
import { DemoUkrainian } from '../shell/ukrainian';

const EVENTS: VdScheduleEvent[] = [
  {
    id: 'e1',
    title: 'Дзвінок: Нова Логістика',
    start: '2026-10-21T09:30',
    end: '2026-10-21T10:00',
    color: 'accent',
  },
  {
    id: 'e2',
    title: 'Демо CRM для Фінтех Плюс',
    start: '2026-10-21T10:00',
    end: '2026-10-21T11:30',
    color: 'success',
  },
  {
    id: 'e3',
    title: 'Узгодження договору',
    start: '2026-10-21T10:30',
    end: '2026-10-21T12:00',
    color: 'warning',
  },
  {
    id: 'e4',
    title: 'Обід з командою',
    start: '2026-10-21T13:00',
    end: '2026-10-21T14:00',
    color: 'neutral',
  },
  {
    id: 'e5',
    title: 'Підготовка комерційної пропозиції для Державного підприємства «Укрзалізниця Сервіс»',
    start: '2026-10-22T14:00',
    end: '2026-10-22T16:30',
    color: 'info',
  },
  {
    id: 'e6',
    title: 'Виставка «Агро Захід»',
    start: '2026-10-20',
    end: '2026-10-22',
    allDay: true,
    color: 'info',
  },
  {
    id: 'e7',
    title: 'Нічний реліз',
    start: '2026-10-23T22:00',
    end: '2026-10-24T01:00',
    color: 'danger',
  },
  { id: 'e8', title: 'Ретро', start: '2026-10-24T11:00', end: '2026-10-24T12:00' },
  {
    id: 'e9',
    title: 'Відпустка Олени',
    start: '2026-10-27',
    end: '2026-10-30',
    allDay: true,
    color: 'neutral',
  },
  {
    id: 'e10',
    title: 'Зустріч з інвестором',
    start: '2026-10-21T16:00',
    end: '2026-10-21T17:00',
    color: 'accent',
  },
  {
    id: 'e11',
    title: 'Онбординг клієнта',
    start: '2026-10-21T17:30',
    end: '2026-10-21T18:15',
    color: 'success',
  },
  { id: 'e12', title: 'Планування спринту', start: '2026-10-05T10:00', end: '2026-10-05T11:00' },
  {
    id: 'e13',
    title: 'Квартальний звіт',
    start: '2026-10-14',
    end: '2026-10-14',
    allDay: true,
    color: 'warning',
  },
];

const RTL_EVENTS: VdScheduleEvent[] = [
  { id: 'r1', title: 'اجتماع مع العميل', start: '2026-10-21T10:00', end: '2026-10-21T11:00' },
  {
    id: 'r2',
    title: 'مراجعة العقد',
    start: '2026-10-22',
    end: '2026-10-22',
    allDay: true,
    color: 'success',
  },
];

const RESOURCES: readonly VdScheduleResource[] = [
  { id: 'olena', title: 'Олена Коваленко' },
  { id: 'taras', title: 'Тарас Бондар' },
  { id: 'room-a', title: 'Переговорна «Говерла»' },
  { id: 'room-b', title: 'Зала «Карпати»' },
];

const RESOURCE_EVENTS: readonly VdScheduleEvent[] = [
  {
    id: 're1',
    title: 'Короткий синк',
    start: '2026-10-21T09:30',
    end: '2026-10-21T10:00',
    color: 'accent',
    resourceId: 'olena',
  },
  {
    id: 're2',
    title: 'Переговори з клієнтом',
    start: '2026-10-21T10:00',
    end: '2026-10-21T12:00',
    color: 'success',
    resourceId: 'olena',
  },
  {
    id: 're3',
    title: 'Узгодження бюджету',
    start: '2026-10-21T10:30',
    end: '2026-10-21T11:30',
    color: 'warning',
    resourceId: 'olena',
  },
  {
    id: 're4',
    title: 'Технічне інтерв’ю',
    start: '2026-10-21T10:00',
    end: '2026-10-21T11:30',
    color: 'info',
    resourceId: 'taras',
  },
  {
    id: 're5',
    title: 'Демонстрація релізу',
    start: '2026-10-21T13:00',
    end: '2026-10-21T14:30',
    color: 'accent',
    resourceId: 'room-a',
  },
  {
    id: 're6',
    title: 'Відрядження',
    start: '2026-10-21',
    end: '2026-10-21',
    allDay: true,
    color: 'neutral',
    resourceId: 'taras',
  },
  {
    id: 're7',
    title: 'Запит без відповідального',
    start: '2026-10-21T11:00',
    end: '2026-10-21T12:00',
    color: 'danger',
  },
  {
    id: 're8',
    title: 'Чергування підтримки',
    start: '2026-10-21',
    end: '2026-10-21',
    allDay: true,
    color: 'info',
  },
];

@Component({
  selector: 'demo-schedule',
  imports: [
    DemoUkrainian,
    FormsModule,
    VdSchedule,
    VdButton,
    VdChoice,
    VdDatePicker,
    VdField,
    VdInput,
    VdSwitch,
    VdTimeInput,
    VD_DIALOG,
    VdOption,
    VdSelect,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="demo-page-head">
      <p class="vd-eyebrow">Components / Schedule</p>
      <h1>Schedule</h1>
      <p>
        Month, week, day and agenda views of events your application owns. Click an event to open
        it, click empty space to create one, drag to move and drag the bottom edge to resize: the
        schedule emits requests and your code applies them with <code>vdScheduleApplyChange</code>.
      </p>
    </header>

    <section class="demo-section" aria-labelledby="activities">
      <div class="demo-section__head">
        <p class="vd-eyebrow">vd-schedule · [(view)] · [(date)] · eventChange</p>
        <h2 id="activities">Активності CRM</h2>
        <p>
          Overlapping meetings, multi-day all-day events, an event across midnight, long Ukrainian
          titles and the current-time line.
        </p>
      </div>
      <vd-schedule
        lang="uk"
        locale="uk"
        label="Активності"
        [attr.lang]="productPresentation() ? 'uk' : null"
        [todayText]="productPresentation() ? 'Сьогодні' : undefined"
        [previousLabel]="productPresentation() ? 'Попередній період' : undefined"
        [nextLabel]="productPresentation() ? 'Наступний період' : undefined"
        [monthText]="productPresentation() ? 'Місяць' : undefined"
        [weekText]="productPresentation() ? 'Тиждень' : undefined"
        [dayText]="productPresentation() ? 'День' : undefined"
        [agendaText]="productPresentation() ? 'Список' : undefined"
        [allDayText]="productPresentation() ? 'Весь день' : undefined"
        [eventsText]="productPresentation() ? eventsTextUk : undefined"
        now="2026-10-21T13:20"
        [events]="events()"
        [(view)]="view"
        [(date)]="date"
        (eventActivate)="openEvent($event)"
        (slotActivate)="create($event)"
        (eventChange)="change($event)"
      />
      @if (productPresentation()) {
        <dialog vdDialog size="sm" [(open)]="eventDetailsOpen" (closed)="onDialogClosed()">
          @if (dialogMode() === 'view') {
            @if (selectedEvent(); as event) {
              <header vdDialogHeader>
                <h2 vdDialogTitle>{{ event.title }}</h2>
              </header>
              <div vdDialogBody>
                @if (event.allDay) {
                  <p>Подія на весь день</p>
                }
                <dl class="event-details">
                  <div>
                    <dt>Початок</dt>
                    <dd>
                      <bdi>{{ formatEventDate(event.start) }}</bdi>
                    </dd>
                  </div>
                  <div>
                    <dt>Кінець</dt>
                    <dd>
                      <bdi>{{ formatEventDate(event.end) }}</bdi>
                    </dd>
                  </div>
                </dl>
              </div>
              <footer vdDialogFooter>
                <button
                  vdButton
                  variant="secondary"
                  type="button"
                  #editAction
                  (click)="startEdit()"
                >
                  Редагувати
                </button>
                <button vdButton variant="primary" vdDialogClose type="button">Закрити</button>
              </footer>
            }
          } @else {
            <form (ngSubmit)="saveEvent()" novalidate>
              <header vdDialogHeader>
                <h2 vdDialogTitle>
                  {{ dialogMode() === 'create' ? 'Нова подія' : 'Редагувати подію' }}
                </h2>
              </header>
              <div vdDialogBody class="event-form">
                <vd-field label="Назва" [error]="titleError() || undefined">
                  <input
                    vdInput
                    #titleInput
                    type="text"
                    name="eventTitle"
                    required
                    autocomplete="off"
                    placeholder="Наприклад, зустріч із командою"
                    [invalid]="!!titleError()"
                    [(ngModel)]="draftTitle"
                    (ngModelChange)="clearErrors()"
                  />
                </vd-field>
                <label vdChoice>
                  <input
                    vdSwitch
                    type="checkbox"
                    name="eventAllDay"
                    [(ngModel)]="draftAllDay"
                    (ngModelChange)="onAllDayToggle($event)"
                  />Подія на весь день
                </label>
                <div class="event-form__row">
                  <vd-field label="Дата початку" [error]="startDateError() || undefined">
                    <vd-date-picker
                      locale="uk"
                      openLabel="Відкрити календар початку"
                      dialogLabel="Оберіть дату початку"
                      previousLabel="Попередній місяць"
                      nextLabel="Наступний місяць"
                      [invalid]="!!startDateError()"
                      [(value)]="draftStartDate"
                      (valueChange)="onStartDateChange($event)"
                    />
                  </vd-field>
                  @if (!draftAllDay()) {
                    <vd-field label="Час початку" [error]="startTimeError() || undefined">
                      <input
                        vdTimeInput
                        type="time"
                        name="eventStartTime"
                        hoursLabel="Год"
                        minutesLabel="Хв"
                        pickerLabel="Оберіть час початку"
                        emptyLabel="Немає доступного часу"
                        [invalid]="!!startTimeError()"
                        [(ngModel)]="draftStartTime"
                        (ngModelChange)="clearErrors()"
                      />
                    </vd-field>
                  }
                </div>
                <div class="event-form__row">
                  <vd-field label="Дата кінця" [error]="endError() || undefined">
                    <vd-date-picker
                      locale="uk"
                      openLabel="Відкрити календар кінця"
                      dialogLabel="Оберіть дату кінця"
                      previousLabel="Попередній місяць"
                      nextLabel="Наступний місяць"
                      [invalid]="!!endError()"
                      [(value)]="draftEndDate"
                      (valueChange)="clearErrors()"
                    />
                  </vd-field>
                  @if (!draftAllDay()) {
                    <vd-field label="Час кінця" [error]="endTimeError() || undefined">
                      <input
                        vdTimeInput
                        type="time"
                        name="eventEndTime"
                        hoursLabel="Год"
                        minutesLabel="Хв"
                        pickerLabel="Оберіть час кінця"
                        emptyLabel="Немає доступного часу"
                        [invalid]="!!endTimeError()"
                        [(ngModel)]="draftEndTime"
                        (ngModelChange)="clearErrors()"
                      />
                    </vd-field>
                  }
                </div>
              </div>
              <footer vdDialogFooter>
                @if (dialogMode() === 'edit') {
                  <button
                    vdButton
                    variant="danger"
                    type="button"
                    class="event-form__delete"
                    (click)="deleteEvent()"
                  >
                    Видалити
                  </button>
                }
                <button vdButton variant="ghost" type="button" (click)="cancelEdit()">
                  Скасувати
                </button>
                <button vdButton variant="primary" type="submit">Зберегти</button>
              </footer>
            </form>
          }
        </dialog>
      }
      <p lang="uk" class="demo-token" data-testid="schedule-last">
        {{
          last() ||
            (productPresentation()
              ? 'Оберіть подію, щоб переглянути деталі.'
              : 'Ще нічого не сталося')
        }}
      </p>
    </section>

    <section class="demo-section" aria-labelledby="readonly">
      <div class="demo-section__head">
        <p class="vd-eyebrow">editable="false" · agenda · English locale</p>
        <h2 id="readonly">Read-only agenda</h2>
      </div>
      <vd-schedule
        lang="uk"
        locale="en-GB"
        view="agenda"
        date="2026-10-20"
        [agendaDays]="7"
        [editable]="false"
        [events]="events()"
      />
    </section>

    <section class="demo-section" aria-labelledby="rtl">
      <div class="demo-section__head">
        <p class="vd-eyebrow">dir="rtl"</p>
        <h2 id="rtl">Right to left</h2>
      </div>
      <div dir="rtl" lang="ar">
        <vd-schedule locale="ar" view="week" date="2026-10-21" [events]="rtlEvents" />
      </div>
    </section>

    <section lang="uk" class="demo-section" aria-labelledby="resources-demo">
      <div class="demo-section__head">
        <p class="vd-eyebrow">Експериментальні можливості · resources · touch · selectable</p>
        <h2 id="resources-demo">Ресурси та створення перетягуванням</h2>
        <p>
          У денному вигляді кожен спеціаліст або кімната отримує окрему колонку. Перетягніть подію
          вбік, щоб змінити ресурс, або протягніть по порожньому часу, щоб створити подію. З
          клавіатури скористайтеся кнопкою «Нова подія».
        </p>
      </div>
      <div class="resource-actions">
        <button vdButton size="sm" variant="primary" type="button" (click)="openResourceCreate()">
          Нова подія
        </button>
      </div>
      <vd-schedule
        lang="uk"
        locale="uk"
        label="Розклад ресурсів"
        data-testid="schedule-resources"
        now="2026-10-21T13:20"
        selectable
        [resources]="resources"
        [events]="resourceEvents()"
        [(view)]="resourceView"
        [(date)]="resourceDate"
        (eventActivate)="onResourceEventActivate($event)"
        (slotActivate)="onResourceSlotActivate($event)"
        (slotSelect)="onResourceSlotSelect($event)"
        (eventChange)="onResourceEventChange($event)"
      />
      <dialog vdDialog size="sm" [(open)]="resourceDialogOpen">
        <form (ngSubmit)="saveResourceEvent()" novalidate>
          <header vdDialogHeader>
            <h2 vdDialogTitle>Нова подія ресурсу</h2>
          </header>
          <div vdDialogBody class="event-form">
            <vd-field label="Назва" [error]="resourceTitleError() || undefined">
              <input
                vdInput
                #resourceTitleInput
                type="text"
                name="resourceEventTitle"
                required
                autocomplete="off"
                placeholder="Наприклад, дзвінок із клієнтом"
                [invalid]="!!resourceTitleError()"
                [(ngModel)]="resourceDraftTitle"
                (ngModelChange)="resourceTitleError.set('')"
              />
            </vd-field>
            <vd-field label="Ресурс">
              <vd-select [(value)]="resourceDraftId">
                <vd-option value="">Без призначення</vd-option>
                @for (res of resources; track res.id) {
                  <vd-option [value]="res.id">{{ res.title }}</vd-option>
                }
              </vd-select>
            </vd-field>
            <div class="event-form__row">
              <vd-field label="Час початку">
                <input
                  vdTimeInput
                  type="time"
                  name="resourceStartTime"
                  hoursLabel="Год"
                  minutesLabel="Хв"
                  pickerLabel="Оберіть час початку"
                  emptyLabel="Немає доступного часу"
                  [(ngModel)]="resourceDraftStart"
                />
              </vd-field>
              <vd-field label="Час кінця">
                <input
                  vdTimeInput
                  type="time"
                  name="resourceEndTime"
                  hoursLabel="Год"
                  minutesLabel="Хв"
                  pickerLabel="Оберіть час кінця"
                  emptyLabel="Немає доступного часу"
                  [(ngModel)]="resourceDraftEnd"
                />
              </vd-field>
            </div>
          </div>
          <footer vdDialogFooter>
            <button vdButton variant="ghost" vdDialogClose type="button">Скасувати</button>
            <button vdButton variant="primary" type="submit">Створити</button>
          </footer>
        </form>
      </dialog>
      <p lang="uk" class="demo-token" data-testid="schedule-resources-last">
        {{ resourceLast() || 'Ще нічого не сталося' }}
      </p>
    </section>
  `,
  styles: `
    .resource-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--vd-space-2);
      margin-block-end: var(--vd-space-3);
    }
    .event-details {
      display: grid;
      gap: var(--vd-space-3);
      margin-block-start: var(--vd-space-2);
    }
    .event-details dt {
      color: var(--vd-color-text-muted);
      font-size: var(--vd-text-sm);
    }
    .event-details dd {
      margin: 0;
    }
    .event-form__row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr));
      align-items: start;
      gap: var(--vd-space-3);
    }
    @media (min-width: 40rem) {
      .event-form__delete {
        margin-inline-end: auto;
      }
    }
    @media (prefers-reduced-motion: no-preference) {
      .event-details,
      .event-form {
        animation: event-panel-reveal var(--vd-duration-base) var(--vd-ease-out);
      }
    }
    @keyframes event-panel-reveal {
      from {
        opacity: 0;
        translate: 0 var(--vd-space-1);
      }
    }
  `,
})
export default class SchedulePage {
  protected readonly events = signal<readonly VdScheduleEvent[]>(EVENTS);
  protected readonly eventsTextUk = vdLocaleUk.schedule.eventsText;
  protected readonly rtlEvents = RTL_EVENTS;
  protected readonly resources = RESOURCES;
  protected readonly resourceEvents = signal<readonly VdScheduleEvent[]>(RESOURCE_EVENTS);
  protected readonly resourceView = signal<VdScheduleView>('day');
  protected readonly resourceDate = signal<VdIsoDate>('2026-10-21');
  protected readonly resourceLast = signal('');
  protected readonly resourceDialogOpen = signal(false);
  protected readonly resourceDraftTitle = signal('');
  protected readonly resourceDraftId = signal<string | null>('olena');
  protected readonly resourceDraftStart = signal('14:00');
  protected readonly resourceDraftEnd = signal('15:00');
  protected readonly resourceTitleError = signal('');
  private readonly resourceTitleInput =
    viewChild<ElementRef<HTMLInputElement>>('resourceTitleInput');
  protected readonly view = signal<VdScheduleView>('week');
  protected readonly date = signal('2026-10-21');
  protected readonly last = signal('');
  private serial = 0;

  protected readonly selectedEvent = signal<VdScheduleEvent | null>(null);
  protected readonly eventDetailsOpen = signal(false);
  protected readonly dialogMode = signal<'view' | 'edit' | 'create'>('view');

  protected readonly draftTitle = signal('');
  protected readonly draftAllDay = signal(false);
  protected readonly draftStartDate = signal<VdIsoDate | null>(null);
  protected readonly draftStartTime = signal('09:00');
  protected readonly draftEndDate = signal<VdIsoDate | null>(null);
  protected readonly draftEndTime = signal('10:00');

  protected readonly titleError = signal('');
  protected readonly startDateError = signal('');
  protected readonly startTimeError = signal('');
  protected readonly endError = signal('');
  protected readonly endTimeError = signal('');

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly toaster = inject(VdToaster);
  private readonly titleInput = viewChild<ElementRef<HTMLInputElement>>('titleInput');
  private readonly editAction = viewChild<ElementRef<HTMLButtonElement>>('editAction');
  private focusTitleOnClose = false;

  protected openEvent(event: VdScheduleEvent): void {
    this.last.set('Відкрито: ' + event.title);
    if (this.productPresentation()) {
      this.selectedEvent.set(event);
      this.dialogMode.set('view');
      this.clearErrors();
      this.eventDetailsOpen.set(true);
    }
  }

  protected startEdit(): void {
    const event = this.selectedEvent();
    if (!event) return;
    this.draftTitle.set(event.title);
    this.draftAllDay.set(!!event.allDay);
    this.draftStartDate.set(event.start.slice(0, 10));
    this.draftEndDate.set(event.end.slice(0, 10));
    this.draftStartTime.set(event.allDay ? '09:00' : event.start.slice(11, 16));
    this.draftEndTime.set(event.allDay ? '10:00' : event.end.slice(11, 16));
    this.clearErrors();
    this.dialogMode.set('edit');
    afterNextRender(() => this.titleInput()?.nativeElement.focus(), { injector: this.injector });
  }

  protected cancelEdit(): void {
    this.clearErrors();
    if (this.dialogMode() === 'edit' && this.selectedEvent()) {
      this.dialogMode.set('view');
      afterNextRender(() => this.editAction()?.nativeElement.focus(), { injector: this.injector });
      return;
    }
    this.eventDetailsOpen.set(false);
  }

  protected onDialogClosed(): void {
    this.dialogMode.set('view');
    this.clearErrors();
    if (this.focusTitleOnClose) {
      this.focusTitleOnClose = false;
      this.host.querySelector<HTMLElement>('.vd-schedule__title')?.focus();
    }
  }

  protected clearErrors(): void {
    this.titleError.set('');
    this.startDateError.set('');
    this.startTimeError.set('');
    this.endError.set('');
    this.endTimeError.set('');
  }

  protected onAllDayToggle(allDay: boolean): void {
    this.clearErrors();
    if (!allDay) {
      if (!this.draftStartTime()) this.draftStartTime.set('09:00');
      if (!this.draftEndTime()) this.draftEndTime.set('10:00');
    }
  }

  protected onStartDateChange(next: VdIsoDate | null): void {
    this.clearErrors();
    const end = this.draftEndDate();
    if (next && (!end || end < next)) this.draftEndDate.set(next);
  }

  protected saveEvent(): void {
    this.clearErrors();
    const title = this.draftTitle().trim();
    const allDay = this.draftAllDay();
    const startDate = this.draftStartDate();
    const endDate = this.draftEndDate();
    const startTime = this.draftStartTime();
    const endTime = this.draftEndTime();

    let invalid = false;
    if (!title) {
      this.titleError.set('Введіть назву події.');
      invalid = true;
    }
    if (!startDate) {
      this.startDateError.set('Оберіть дату початку.');
      invalid = true;
    }
    if (!endDate) {
      this.endError.set('Оберіть дату кінця.');
      invalid = true;
    }
    if (!allDay) {
      if (!/^\d{2}:\d{2}$/.test(startTime)) {
        this.startTimeError.set('Оберіть час початку.');
        invalid = true;
      }
      if (!/^\d{2}:\d{2}$/.test(endTime)) {
        this.endTimeError.set('Оберіть час кінця.');
        invalid = true;
      }
    }
    if (invalid || !startDate || !endDate) return;

    const start = allDay ? startDate : `${startDate}T${startTime}`;
    const end = allDay ? endDate : `${endDate}T${endTime}`;
    if (allDay ? end < start : end <= start) {
      const message = allDay
        ? 'Дата кінця не може бути раніше за початок.'
        : 'Кінець має бути пізніше за початок.';
      if (!allDay && startDate === endDate) this.endTimeError.set(message);
      else this.endError.set(message);
      return;
    }

    if (this.dialogMode() === 'edit') {
      const current = this.selectedEvent();
      if (!current) return;
      const updated: VdScheduleEvent = {
        ...current,
        title,
        start,
        end,
        allDay: allDay || undefined,
      };
      this.events.set(this.events().map((item) => (item.id === current.id ? updated : item)));
      this.selectedEvent.set(updated);
      this.last.set('Збережено: ' + updated.title);
    } else {
      const created: VdScheduleEvent = {
        id: `new-${++this.serial}`,
        title,
        start,
        end,
        allDay: allDay || undefined,
        color: 'accent',
      };
      this.events.set([...this.events(), created]);
      this.selectedEvent.set(created);
      this.last.set('Створено: ' + created.title);
    }
    this.eventDetailsOpen.set(false);
  }

  protected deleteEvent(): void {
    const current = this.selectedEvent();
    if (!current) return;
    const list = this.events();
    const index = list.findIndex((item) => item.id === current.id);
    this.events.set(list.filter((item) => item.id !== current.id));
    this.selectedEvent.set(null);
    this.last.set('Видалено: ' + current.title);
    this.focusTitleOnClose = true;
    this.eventDetailsOpen.set(false);
    this.toaster.show({
      title: 'Подію видалено',
      description: current.title,
      action: {
        label: 'Повернути',
        onClick: () => {
          const items = this.events();
          if (items.some((item) => item.id === current.id)) return;
          const next = [...items];
          next.splice(Math.min(index >= 0 ? index : next.length, next.length), 0, current);
          this.events.set(next);
          this.last.set('Повернуто: ' + current.title);
        },
      },
    });
  }

  protected formatEventDate(value: string): string {
    return new Intl.DateTimeFormat('uk-UA', {
      dateStyle: 'medium',
      ...(value.includes('T') ? { timeStyle: 'short' } : {}),
      timeZone: 'UTC',
    }).format(new Date(value.length === 10 ? value + 'T00:00Z' : value + 'Z'));
  }

  protected change(change: VdScheduleEventChange): void {
    this.events.set(vdScheduleApplyChange(this.events(), change));
    this.last.set(`${change.kind}: ${change.id} → ${change.start} – ${change.end}`);
  }

  protected create(slot: VdScheduleSlot): void {
    if (this.productPresentation()) {
      this.selectedEvent.set(null);
      this.draftTitle.set('');
      this.draftAllDay.set(!slot.time);
      this.draftStartDate.set(slot.date);
      this.draftEndDate.set(slot.date);
      this.draftStartTime.set(slot.time ?? '09:00');
      this.draftEndTime.set(slot.time ? this.plus30(slot.time) : '10:00');
      this.clearErrors();
      this.dialogMode.set('create');
      this.eventDetailsOpen.set(true);
      return;
    }
    const id = `new-${++this.serial}`;
    const event: VdScheduleEvent = slot.time
      ? {
          id,
          title: 'Нова подія',
          start: `${slot.date}T${slot.time}`,
          end: `${slot.date}T${this.plus30(slot.time)}`,
        }
      : { id, title: 'Нова подія', start: slot.date, end: slot.date, allDay: true };
    this.events.set([...this.events(), event]);
    this.last.set(`Створено: ${event.start}`);
  }

  private plus30(time: string): string {
    const [h, m] = time.split(':').map(Number);
    const total = Math.min(h * 60 + m + 30, 23 * 60 + 59);
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  protected openResourceCreate(): void {
    this.resourceDraftTitle.set('');
    this.resourceDraftId.set('olena');
    this.resourceDraftStart.set('14:00');
    this.resourceDraftEnd.set('15:00');
    this.resourceTitleError.set('');
    this.resourceDialogOpen.set(true);
    afterNextRender(() => this.resourceTitleInput()?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  protected saveResourceEvent(): void {
    const title = this.resourceDraftTitle().trim();
    if (!title) {
      this.resourceTitleError.set('Введіть назву події.');
      return;
    }
    const date = this.resourceDate();
    const resId = this.resourceDraftId();
    const created: VdScheduleEvent = {
      id: `res-${++this.serial}`,
      title,
      start: `${date}T${this.resourceDraftStart()}`,
      end: `${date}T${this.resourceDraftEnd()}`,
      color: 'accent',
      ...(resId ? { resourceId: resId } : {}),
    };
    this.resourceEvents.set([...this.resourceEvents(), created]);
    this.resourceLast.set(
      `Створено формою: ${created.title} (${created.resourceId ?? 'unassigned'})`,
    );
    this.resourceDialogOpen.set(false);
  }

  protected onResourceEventActivate(event: VdScheduleEvent): void {
    this.resourceLast.set(`Відкрито: ${event.title}`);
  }

  protected onResourceSlotActivate(slot: VdScheduleSlot): void {
    const res = slot.resourceId === undefined ? '' : ` [${slot.resourceId ?? 'unassigned'}]`;
    this.resourceLast.set(`slotActivate: ${slot.date} ${slot.time ?? 'all-day'}${res}`);
  }

  protected onResourceSlotSelect(sel: VdScheduleSlotSelect): void {
    const endIso =
      sel.end === '24:00'
        ? `${new Date(Date.parse(sel.date + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10)}T00:00`
        : `${sel.date}T${sel.end}`;
    const created: VdScheduleEvent = {
      id: `sel-${++this.serial}`,
      title: 'Обраний слот',
      start: `${sel.date}T${sel.start}`,
      end: endIso,
      color: 'info',
      ...(sel.resourceId ? { resourceId: sel.resourceId } : {}),
    };
    this.resourceEvents.set([...this.resourceEvents(), created]);
    const res = sel.resourceId === undefined ? '' : ` [${sel.resourceId ?? 'unassigned'}]`;
    this.resourceLast.set(`slotSelect: ${sel.date} ${sel.start}–${sel.end}${res}`);
  }

  protected onResourceEventChange(change: VdScheduleEventChange): void {
    this.resourceEvents.set(vdScheduleApplyChange(this.resourceEvents(), change));
    const res = change.resourceId === undefined ? '' : ` [${change.resourceId ?? 'unassigned'}]`;
    this.resourceLast.set(`${change.kind}: ${change.id} → ${change.start} – ${change.end}${res}`);
  }

  protected readonly productPresentation = signal(false);
  private compactPrepared = false;

  prepareWorkshopProduct(compact: boolean, product: boolean): void {
    this.productPresentation.set(product);
    if (!product || !compact || this.compactPrepared) return;
    this.compactPrepared = true;
    if (this.view() === 'week') this.view.set('agenda');
  }

  readonly workshopProperties = [
    workshopChoice('Calendar view', this.view, ['day', 'week', 'month', 'agenda']),
  ];
}
