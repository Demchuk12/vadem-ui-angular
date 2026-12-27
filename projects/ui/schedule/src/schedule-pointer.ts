import {
  VdIsoDate,
  VdScheduleEvent,
  VdScheduleEventChange,
  VdScheduleHit,
  VdScheduleItem,
  VdScheduleResource,
  VdScheduleSelectionRange,
  VdScheduleSlotSelect,
  VdScheduleView,
  vdScheduleEdgeScroll,
  vdScheduleSelectRange,
  vdScheduleTouchBlockKind,
} from './core/schedule';

/** Touch: hold still this long to lift an event or start range selection; moving earlier scrolls. */
const LONG_PRESS_MS = 400;
const TOUCH_SLOP = 8;
const MOUSE_THRESHOLD = 4;
const EDGE = 48;
const EDGE_STEP = 14;

export interface SchedulePreview {
  readonly change: VdScheduleEventChange;
  readonly item: VdScheduleItem;
}

export interface ScheduleSelection {
  readonly date: VdIsoDate;
  readonly resourceId?: string | null;
  readonly range: VdScheduleSelectionRange;
}

interface BaseInteraction {
  readonly pointer: number;
  readonly element: HTMLElement;
  readonly touch: boolean;
  readonly view: VdScheduleView;
  readonly date: VdIsoDate;
  readonly events: readonly VdScheduleEvent[];
  readonly resources: readonly VdScheduleResource[];
  readonly x: number;
  readonly y: number;
  lastX: number;
  lastY: number;
  active: boolean;
  timer: ReturnType<typeof setTimeout> | null;
  frame: number | null;
  dx: -1 | 0 | 1;
  dy: -1 | 0 | 1;
}

interface EventDrag<E extends VdScheduleEvent> extends BaseInteraction {
  readonly mode: 'drag';
  readonly item: VdScheduleItem<E>;
  readonly kind: 'move' | 'resize';
  readonly origin: VdScheduleHit | null;
}

interface SlotSelect extends BaseInteraction {
  readonly mode: 'select';
  readonly column: HTMLElement;
  readonly slotDate: VdIsoDate;
  readonly resourceId?: string | null;
  readonly anchorMinute: number;
}

type Interaction<E extends VdScheduleEvent> = EventDrag<E> | SlotSelect;

export interface SchedulePointerHost<E extends VdScheduleEvent> {
  readonly host: HTMLElement;
  readonly view: () => VdScheduleView;
  readonly date: () => VdIsoDate;
  readonly events: () => readonly E[];
  readonly resources: () => readonly VdScheduleResource[];
  readonly editable: () => boolean;
  readonly selectable: () => boolean;
  readonly valid: () => boolean;
  readonly frameScrolls: () => boolean;
  readonly visibleMinutes: () => readonly [number, number];
  readonly slot: () => number;
  readonly pointAt: (x: number, y: number, allDay: boolean) => VdScheduleHit | null;
  readonly minuteAt: (column: HTMLElement, y: number) => number;
  readonly changeAt: (
    item: VdScheduleItem<E>,
    kind: 'move' | 'resize',
    origin: VdScheduleHit | null,
    x: number,
    y: number,
  ) => VdScheduleEventChange | null;
  readonly setDragging: (id: string | null) => void;
  readonly setPreview: (preview: SchedulePreview | null) => void;
  readonly setSelection: (selection: ScheduleSelection | null) => void;
  readonly onEventChange: (item: VdScheduleItem<E>, change: VdScheduleEventChange) => void;
  readonly onCancelDrag: (item: VdScheduleItem<E>) => void;
  readonly onSlotSelect: (selection: VdScheduleSlotSelect) => void;
}

/**
 * Manages mouse/pen and touch pointer interactions for VdSchedule: moving/resizing events
 * (4px mouse threshold or 400ms touch hold) and vertical range selection on empty time,
 * including second-finger cancellation, click/contextmenu suppression and edge auto-scroll.
 */
export class SchedulePointer<E extends VdScheduleEvent> {
  private current: Interaction<E> | null = null;
  private suppressClick = false;

  constructor(private readonly ctx: SchedulePointerHost<E>) {}

  /** Attaches host-level listeners for touch scroll lock, multi-touch cancel, contextmenu and click suppression. */
  attach(): () => void {
    const host = this.ctx.host;
    const touchMove = (event: TouchEvent) => {
      if (this.current?.touch && this.current.active) event.preventDefault();
    };
    const touchStart = (event: TouchEvent) => {
      if (this.current?.touch && event.touches.length > 1) {
        this.suppressClick = this.current.active;
        this.finish(true);
      }
    };
    const pointerDown = (event: PointerEvent) => {
      if (this.current?.touch && event.pointerId !== this.current.pointer) {
        this.suppressClick = this.current.active;
        this.finish(true);
        return;
      }
      this.suppressClick = false;
    };
    const contextMenu = (event: Event) => {
      if (this.current?.touch) event.preventDefault();
    };
    const click = (event: Event) => {
      if (!this.suppressClick) return;
      this.suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    };
    const move = (event: PointerEvent) => this.move(event);
    const end = (event: PointerEvent) => this.end(event);
    const cancel = (event: PointerEvent) => this.cancelEvent(event);
    // Native listeners: a template binding would re-render the schedule on every hover.
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerup', end);
    host.addEventListener('pointercancel', cancel);
    host.addEventListener('lostpointercapture', cancel);
    host.addEventListener('touchmove', touchMove, { passive: false });
    host.addEventListener('touchstart', touchStart, { passive: true });
    host.addEventListener('pointerdown', pointerDown, true);
    host.addEventListener('contextmenu', contextMenu);
    host.addEventListener('click', click, true);
    return () => {
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerup', end);
      host.removeEventListener('pointercancel', cancel);
      host.removeEventListener('lostpointercapture', cancel);
      host.removeEventListener('touchmove', touchMove);
      host.removeEventListener('touchstart', touchStart);
      host.removeEventListener('pointerdown', pointerDown, true);
      host.removeEventListener('contextmenu', contextMenu);
      host.removeEventListener('click', click, true);
    };
  }

  /** Cancels an active interaction if inputs or view change underneath it. */
  sync(): void {
    const cur = this.current;
    if (!cur) return;
    const changed =
      this.ctx.view() !== cur.view ||
      this.ctx.date() !== cur.date ||
      this.ctx.resources() !== cur.resources;
    if (cur.mode === 'drag') {
      if (changed || !this.ctx.editable() || this.ctx.events() !== cur.events) this.finish(true);
    } else if (changed || !this.ctx.selectable()) {
      this.finish(false);
    }
  }

  startDrag(
    event: PointerEvent,
    item: VdScheduleItem<E>,
    kind: 'move' | 'resize',
    clippedEnd = false,
  ): void {
    if (
      !this.ctx.editable() ||
      !this.ctx.valid() ||
      !event.isPrimary ||
      event.button !== 0 ||
      this.current
    )
      return;
    if (kind === 'resize') event.stopPropagation();
    const element = (
      kind === 'resize'
        ? (event.currentTarget as HTMLElement).closest('.vd-schedule__block')
        : event.currentTarget
    ) as HTMLElement | null;
    if (!element) return;
    const touch = event.pointerType === 'touch';
    let actualKind = kind;
    if (touch && !item.allDay && this.ctx.view() !== 'month') {
      const rect = element.getBoundingClientRect();
      actualKind = vdScheduleTouchBlockKind(rect.top, rect.height, event.clientY, clippedEnd);
    }
    const interaction: EventDrag<E> = {
      mode: 'drag',
      pointer: event.pointerId,
      element,
      item,
      kind: actualKind,
      origin: this.ctx.pointAt(event.clientX, event.clientY, item.allDay),
      touch,
      view: this.ctx.view(),
      date: this.ctx.date(),
      events: this.ctx.events(),
      resources: this.ctx.resources(),
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      active: false,
      timer: null,
      frame: null,
      dx: 0,
      dy: 0,
    };
    this.begin(event, interaction);
  }

  startSelect(
    event: PointerEvent,
    column: HTMLElement,
    date: VdIsoDate,
    resourceId?: string | null,
  ): void {
    if (
      !this.ctx.selectable() ||
      !this.ctx.valid() ||
      !event.isPrimary ||
      event.button !== 0 ||
      this.current
    )
      return;
    if ((event.target as Element | null)?.closest('button')) return;
    const interaction: SlotSelect = {
      mode: 'select',
      pointer: event.pointerId,
      element: column,
      column,
      slotDate: date,
      resourceId,
      anchorMinute: this.ctx.minuteAt(column, event.clientY),
      touch: event.pointerType === 'touch',
      view: this.ctx.view(),
      date: this.ctx.date(),
      events: this.ctx.events(),
      resources: this.ctx.resources(),
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      active: false,
      timer: null,
      frame: null,
      dx: 0,
      dy: 0,
    };
    this.begin(event, interaction);
  }

  move(event: PointerEvent): void {
    const cur = this.current;
    if (!cur || cur.pointer !== event.pointerId) return;
    cur.lastX = event.clientX;
    cur.lastY = event.clientY;
    const distance = Math.hypot(cur.lastX - cur.x, cur.lastY - cur.y);
    if (!cur.active) {
      if (cur.touch) {
        if (distance > TOUCH_SLOP) this.finish(false);
        return;
      }
      if (event.buttons === 0) {
        this.finish(false);
        return;
      }
      if (distance < MOUSE_THRESHOLD) return;
      this.activate(cur);
    } else if (!cur.touch && event.buttons === 0) {
      this.finish(false);
      return;
    }
    this.track(cur);
  }

  end(event: PointerEvent): void {
    const cur = this.current;
    if (!cur || cur.pointer !== event.pointerId) return;
    cur.lastX = event.clientX;
    cur.lastY = event.clientY;
    this.suppressClick = cur.active;
    if (cur.mode === 'drag') {
      const change = cur.active
        ? this.ctx.changeAt(cur.item, cur.kind, cur.origin, cur.lastX, cur.lastY)
        : null;
      this.finish(cur.active && !change);
      if (change) this.ctx.onEventChange(cur.item, change);
      return;
    }
    const sel = cur.active ? this.selectionFor(cur) : null;
    this.finish(false);
    if (sel) {
      const payload: VdScheduleSlotSelect =
        cur.resourceId !== undefined
          ? { date: cur.slotDate, start: sel.start, end: sel.end, resourceId: cur.resourceId }
          : { date: cur.slotDate, start: sel.start, end: sel.end };
      this.ctx.onSlotSelect(payload);
    }
  }

  cancelEvent(event: PointerEvent): void {
    // Touch capture may transfer from a child element to the lifted target.
    if (event.type === 'lostpointercapture' && event.target !== this.current?.element) return;
    if (this.current && event.pointerId === this.current.pointer) {
      this.suppressClick = this.current.active;
      this.finish(this.current.active);
    }
  }

  key(event: KeyboardEvent): boolean {
    if (!this.current) return false;
    if (event.isComposing) return true;
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
      }
      this.suppressClick = this.current.active;
      this.finish(true);
      return true;
    }
    return false;
  }

  finish(announce: boolean): void {
    const cur = this.current;
    this.current = null;
    this.ctx.setDragging(null);
    this.ctx.setPreview(null);
    this.ctx.setSelection(null);
    if (!cur) return;
    if (cur.timer !== null) clearTimeout(cur.timer);
    if (cur.frame !== null) {
      this.ctx.host.ownerDocument.defaultView?.cancelAnimationFrame(cur.frame);
    }
    if (cur.element.hasPointerCapture?.(cur.pointer))
      cur.element.releasePointerCapture(cur.pointer);
    if (announce && cur.active && cur.mode === 'drag') this.ctx.onCancelDrag(cur.item);
  }

  private begin(event: PointerEvent, interaction: Interaction<E>): void {
    this.current = interaction;
    if (interaction.touch) {
      interaction.timer = setTimeout(() => {
        interaction.timer = null;
        if (this.current !== interaction) return;
        try {
          interaction.element.setPointerCapture(interaction.pointer);
        } catch {
          this.finish(false);
          return;
        }
        this.activate(interaction);
        this.track(interaction);
      }, LONG_PRESS_MS);
      return;
    }
    try {
      interaction.element.setPointerCapture(event.pointerId);
    } catch {
      this.current = null;
      return;
    }
    event.preventDefault();
  }

  private activate(cur: Interaction<E>): void {
    cur.active = true;
    const doc = this.ctx.host.ownerDocument;
    if (cur.mode === 'drag') {
      if (!cur.element.contains(doc.activeElement)) cur.element.focus({ preventScroll: true });
      this.ctx.setDragging(cur.item.event.id);
      return;
    }
    if (!this.ctx.host.contains(doc.activeElement)) {
      this.ctx.host
        .querySelector<HTMLElement>(
          '.vd-schedule__timegrid[tabindex="0"], .vd-schedule__scroll[tabindex="0"]',
        )
        ?.focus({ preventScroll: true });
    }
  }

  private track(cur: Interaction<E>): void {
    this.updateVisual(cur);
    this.updateEdgeScroll(cur);
  }

  private updateVisual(cur: Interaction<E>): void {
    if (cur.mode === 'drag') {
      const change = this.ctx.changeAt(cur.item, cur.kind, cur.origin, cur.lastX, cur.lastY);
      this.ctx.setPreview(change ? { change, item: cur.item } : null);
      return;
    }
    const range = this.selectionFor(cur);
    this.ctx.setSelection({ date: cur.slotDate, resourceId: cur.resourceId, range });
  }

  private selectionFor(cur: SlotSelect): VdScheduleSelectionRange {
    const [from, to] = this.ctx.visibleMinutes();
    const currentMin = this.ctx.minuteAt(cur.column, cur.lastY);
    return vdScheduleSelectRange(cur.anchorMinute, currentMin, from, to, this.ctx.slot());
  }

  private updateEdgeScroll(cur: Interaction<E>): void {
    const view = this.ctx.view();
    if (view !== 'week' && view !== 'day') return;
    const frameScrolls = this.ctx.frameScrolls();
    const scroller = this.ctx.host.querySelector<HTMLElement>(
      frameScrolls ? '.vd-schedule__timegrid' : '.vd-schedule__scroll',
    );
    if (!scroller) return;
    const horizontal =
      frameScrolls &&
      cur.mode === 'drag' &&
      cur.kind === 'move' &&
      scroller.scrollWidth > scroller.clientWidth;
    const vertical =
      (cur.mode === 'select' || !cur.item.allDay) && scroller.scrollHeight > scroller.clientHeight;
    if (!horizontal && !vertical) {
      cur.dx = 0;
      cur.dy = 0;
      return;
    }
    const bounds = scroller.getBoundingClientRect();
    const insetTop = frameScrolls
      ? (scroller.querySelector('.vd-schedule__days-head')?.getBoundingClientRect().height ?? 0)
      : 0;
    const insetStart = frameScrolls
      ? (scroller.querySelector('.vd-schedule__gutter')?.getBoundingClientRect().width ?? 0)
      : 0;
    const rtl =
      this.ctx.host.ownerDocument.defaultView?.getComputedStyle(scroller).direction === 'rtl';
    const { dx, dy } = vdScheduleEdgeScroll(cur.lastX, cur.lastY, bounds, {
      edge: EDGE,
      horizontal,
      vertical,
      insetTop,
      insetStart,
      rtl,
    });
    cur.dx = dx;
    cur.dy = dy;
    if ((dx || dy) && cur.frame === null) {
      const win = this.ctx.host.ownerDocument.defaultView;
      const step = () => {
        if (this.current !== cur || (!cur.dx && !cur.dy) || !win) {
          cur.frame = null;
          return;
        }
        scroller.scrollBy({
          left: cur.dx * EDGE_STEP,
          top: cur.dy * EDGE_STEP,
          behavior: 'instant',
        });
        this.updateVisual(cur);
        cur.frame = win.requestAnimationFrame(step);
      };
      cur.frame = win?.requestAnimationFrame(step) ?? null;
    }
  }
}
