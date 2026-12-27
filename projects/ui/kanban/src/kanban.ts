import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  TemplateRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { VdButton } from '@vadem/ui/button';
import { vdUniqueId } from '@vadem/ui/field';
import { VdIcon } from '@vadem/ui/icon';
import { vdTexts } from '@vadem/ui/locale';
import { VD_MENU } from '@vadem/ui/menu';
import {
  VdKanbanCardData,
  VdKanbanColumn,
  VdKanbanMove,
  vdKanbanColumnAt,
  VdKanbanColumnMove,
  vdKanbanBlocked,
  vdKanbanCanReorder,
  vdKanbanLimit,
  vdKanbanLimitState,
  vdKanbanInsertIndex,
  vdKanbanMoveRequest,
  vdKanbanValid,
} from './core/kanban';

/** Template context for `ng-template[vdKanbanCard]` and `ng-template[vdKanbanColumnHeader]`. */
export interface VdKanbanCardContext<T extends VdKanbanCardData = VdKanbanCardData> {
  $implicit: T;
  column: VdKanbanColumn<T>;
  index: number;
}
export interface VdKanbanColumnContext<T extends VdKanbanCardData = VdKanbanCardData> {
  $implicit: VdKanbanColumn<T>;
}

/** Card content. Without it, a card shows its `label`. */
@Directive({ selector: 'ng-template[vdKanbanCard]' })
export class VdKanbanCard {
  readonly template = inject<TemplateRef<VdKanbanCardContext>>(TemplateRef);
}

/** Extra column header content after the title and count (for example a total). */
@Directive({ selector: 'ng-template[vdKanbanColumnHeader]' })
export class VdKanbanColumnHeader {
  readonly template = inject<TemplateRef<VdKanbanColumnContext>>(TemplateRef);
}

interface Drag {
  pointer: number;
  element: HTMLElement;
  columns: readonly VdKanbanColumn[];
  id: string;
  column: boolean;
  label: string;
  touch: boolean;
  x: number;
  y: number;
  lastX: number;
  lastY: number;
  active: boolean;
  /** Long-press timer for touch. */
  timer: ReturnType<typeof setTimeout> | null;
  ghost: HTMLElement | null;
  offsetX: number;
  offsetY: number;
  /** Horizontal auto-scroll direction while the pointer rests near a board edge. */
  scroll: -1 | 0 | 1;
  frame: number | null;
}
interface Drop {
  columnId: string;
  index: number;
  cardId: string | null;
  edge: 'before' | 'after' | null;
}

/** Where a card was before the columns changed (viewport coordinates). */
interface Place {
  x: number;
  y: number;
  column: string;
}
interface Shift {
  card: HTMLElement;
  id: string;
  x: number;
  y: number;
  /** Moved to another column: flies above the cards it passes. */
  above: boolean;
}

/** Elements inside a card that keep their own pointer behavior (no drag starts there). */
const INTERACTIVE = 'a, button, input, select, textarea, label, [contenteditable], [tabindex]';
const INTERACTIVE_TOUCH = 'button, input, select, textarea, label, [contenteditable]';
/** Touch: hold still this long to pick a card up; moving earlier scrolls instead. */
const LONG_PRESS_MS = 400;
const TOUCH_SLOP = 8;
const EDGE = 48;
const EDGE_STEP = 14;

/**
 * A board of columns and cards. The application owns the data: the board never changes
 * `columns` itself, it emits `cardMove` requests (from the Move menu or a pointer drag) and the
 * application applies them (for example with `vdKanbanApplyMove`). Spec: specs/kanban.md
 */
@Component({
  selector: 'vd-kanban',
  imports: [NgTemplateOutlet, VdButton, VdIcon, VD_MENU],
  template: `
    <p class="vd-visually-hidden" [id]="instructionsId">{{ t().instructions }}</p>
    @if (!valid()) {
      <p class="vd-kanban__invalid">{{ t().invalidText }}</p>
    } @else {
      <div
        class="vd-kanban__columns"
        role="group"
        (pointermove)="pointerMove($event)"
        (pointerup)="end($event)"
        (pointercancel)="pointerCancel($event)"
        (lostpointercapture)="pointerCancel($event)"
        [attr.aria-label]="t().label"
        [attr.aria-describedby]="instructionsId"
      >
        @for (column of columns(); track column.id; let c = $index) {
          @let limit = limitOf(column);
          @let movable = reorderColumns() && !column.locked && !disabled();
          <section
            [attr.data-limit]="limitState(column)"
            [attr.tabindex]="movable ? -1 : null"
            [attr.data-dragging]="dragging()?.column && dragging()?.id === column.id ? '' : null"
            [attr.data-drop]="
              dragging()?.column && drop()?.columnId === column.id ? drop()?.edge : null
            "
            class="vd-kanban__column"
            [attr.aria-labelledby]="baseId + '-title-' + c"
            [attr.data-column-id]="column.id"
            [attr.data-drop-target]="
              !dragging()?.column && drop()?.columnId === column.id ? '' : null
            "
          >
            <header
              class="vd-kanban__header"
              [attr.data-movable]="movable ? '' : null"
              (pointerdown)="start($event, column)"
            >
              <p class="vd-kanban__title" [id]="baseId + '-title-' + c">
                <bdi>{{ column.title }}</bdi>
                <span class="vd-kanban__count" aria-hidden="true">{{
                  limit === null ? column.cards.length : column.cards.length + ' / ' + limit
                }}</span>
                <span class="vd-visually-hidden"
                  >,
                  {{
                    limit === null
                      ? t().countText(column.cards.length)
                      : t().limitedCountText(column.cards.length, limit)
                  }}{{ column.locked ? ', ' + t().lockedText : '' }}</span
                >
              </p>
              @if (reorderColumns()) {
                <button
                  vdButton
                  class="vd-kanban__column-move"
                  variant="ghost"
                  size="sm"
                  iconOnly
                  type="button"
                  [disabled]="!movable"
                  [attr.aria-label]="t().columnMoveLabel(column.title)"
                  [vdMenuTrigger]="orderMenu"
                >
                  <vd-icon [name]="column.locked ? 'lock' : 'more-horizontal'" />
                </button>
                <div vdMenu #orderMenu="vdMenu">
                  <button
                    vdMenuItem
                    [disabled]="!canReorder(columns(), c, c - 1)"
                    (click)="moveColumn(c, c - 1, 'menu')"
                  >
                    {{ t().earlierText }}
                  </button>
                  <button
                    vdMenuItem
                    [disabled]="!canReorder(columns(), c, c + 1)"
                    (click)="moveColumn(c, c + 1, 'menu')"
                  >
                    {{ t().laterText }}
                  </button>
                </div>
              }
              @if (columnHeader(); as header) {
                <div class="vd-kanban__header-extra">
                  <ng-container
                    [ngTemplateOutlet]="header.template"
                    [ngTemplateOutletContext]="{ $implicit: column }"
                  />
                </div>
              }
            </header>
            <ul
              class="vd-kanban__cards"
              role="list"
              [attr.aria-labelledby]="baseId + '-title-' + c"
            >
              @for (card of column.cards; track card.id; let i = $index, last = $last) {
                <li
                  class="vd-kanban__card"
                  tabindex="-1"
                  [attr.data-card-id]="card.id"
                  [attr.data-locked]="column.locked || card.locked ? '' : null"
                  [attr.data-dragging]="
                    !dragging()?.column && dragging()?.id === card.id ? '' : null
                  "
                  [attr.data-drop]="drop()?.cardId === card.id ? drop()?.edge : null"
                  (pointerdown)="start($event, column, card)"
                >
                  <div class="vd-kanban__content">
                    @if (cardTemplate(); as tpl) {
                      <ng-container
                        [ngTemplateOutlet]="tpl.template"
                        [ngTemplateOutletContext]="{ $implicit: card, column, index: i }"
                      />
                    } @else {
                      <bdi>{{ card.label }}</bdi>
                    }
                  </div>
                  @if (column.locked || card.locked) {
                    <vd-icon name="lock" [label]="t().lockedText" />
                  } @else {
                    <button
                      vdButton
                      class="vd-kanban__move"
                      variant="ghost"
                      size="sm"
                      iconOnly
                      type="button"
                      [disabled]="disabled()"
                      [attr.aria-label]="t().moveLabel(card.label)"
                      [vdMenuTrigger]="menu"
                    >
                      <vd-icon name="more-horizontal" />
                    </button>
                    <div vdMenu #menu="vdMenu">
                      <button
                        vdMenuItem
                        [disabled]="i === 0"
                        (click)="moveTo(card.id, column.id, i - 1)"
                      >
                        <vd-icon name="arrow-up" />{{ t().upText }}
                      </button>
                      <button
                        vdMenuItem
                        [disabled]="last"
                        (click)="moveTo(card.id, column.id, i + 1)"
                      >
                        <vd-icon name="arrow-down" />{{ t().downText }}
                      </button>
                      @if (columns().length > 1) {
                        <div vdMenuSeparator></div>
                        <p vdMenuLabel>{{ t().moveToText }}</p>
                        @for (target of columns(); track target.id) {
                          @if (target.id !== column.id) {
                            @let reason = blocked(target, enforceLimits());
                            <button
                              vdMenuItem
                              [disabled]="!!reason"
                              [attr.aria-label]="
                                reason
                                  ? target.title +
                                    ', ' +
                                    (reason === 'locked' ? t().lockedText : t().fullText)
                                  : null
                              "
                              (click)="moveTo(card.id, target.id, target.cards.length)"
                            >
                              <bdi>{{ target.title }}</bdi>
                            </button>
                          }
                        }
                      }
                    </div>
                  }
                </li>
              } @empty {
                <li class="vd-kanban__empty">{{ t().emptyText }}</li>
              }
            </ul>
          </section>
        }
      </div>
    }
    <p class="vd-visually-hidden" role="status" aria-atomic="true">
      @for (message of messages(); track message.serial) {
        <span>{{ message.text }}</span>
      }
    </p>
  `,
  host: {
    class: 'vd-kanban',
    '[attr.data-state]':
      '!valid() ? "invalid" : disabled() ? "disabled" : dragging() ? "dragging" : "idle"',
    '(keydown)': 'key($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class VdKanban<T extends VdKanbanCardData = VdKanbanCardData> {
  readonly columns = input<readonly VdKanbanColumn<T>[]>([]);
  /** Disables every move (menus and dragging). Card content stays interactive. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Experimental column ordering. */
  readonly reorderColumns = input(false, { transform: booleanAttribute });
  /** Experimental. Refuse incoming cards in full columns. */
  readonly enforceLimits = input(false, { transform: booleanAttribute });
  /** Experimental. Apply the request with vdKanbanApplyColumnMove. */
  readonly columnMove = output<VdKanbanColumnMove>();
  readonly label = input<string>();
  readonly instructions = input<string>();
  readonly emptyText = input<string>();
  readonly invalidText = input<string>();
  readonly countText = input<(count: number) => string>();
  readonly moveLabel = input<(card: string) => string>();
  readonly upText = input<string>();
  readonly downText = input<string>();
  readonly moveToText = input<string>();
  readonly movedText =
    input<(card: string, column: string, position: number, total: number) => string>();
  readonly canceledText = input<(card: string) => string>();
  /** A move request. Apply it to `columns` to make it happen; ignore it to reject it. */
  readonly cardMove = output<VdKanbanMove>();

  protected readonly limitOf = vdKanbanLimit;
  protected readonly limitState = vdKanbanLimitState;
  protected readonly blocked = vdKanbanBlocked;
  protected readonly canReorder = vdKanbanCanReorder;
  private readonly localeOnly = signal(undefined);
  protected readonly t = vdTexts('kanban', {
    columnMoveLabel: this.localeOnly,
    earlierText: this.localeOnly,
    laterText: this.localeOnly,
    columnMovedText: this.localeOnly,
    limitedCountText: this.localeOnly,
    lockedText: this.localeOnly,
    fullText: this.localeOnly,
    label: this.label,
    instructions: this.instructions,
    emptyText: this.emptyText,
    invalidText: this.invalidText,
    countText: this.countText,
    moveLabel: this.moveLabel,
    upText: this.upText,
    downText: this.downText,
    moveToText: this.moveToText,
    movedText: this.movedText,
    canceledText: this.canceledText,
  });
  protected readonly cardTemplate = contentChild(VdKanbanCard);
  protected readonly columnHeader = contentChild(VdKanbanColumnHeader);
  protected readonly valid = computed(() => vdKanbanValid(this.columns()));
  protected readonly baseId = vdUniqueId('vd-kanban');
  protected readonly instructionsId = this.baseId + '-instructions';
  protected readonly dragging = signal<Drag | null>(null);
  protected readonly drop = signal<Drop | null>(null);
  protected readonly messages = signal<readonly { serial: number; text: string }[]>([]);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private drag: Drag | null = null;
  /** Restore focus when the application renders the requested move. */
  private pendingFocus: VdKanbanColumnMove | string | null = null;
  /** The click that follows a finished drag must not follow a link or activate content. */
  private suppressClick = false;
  private serial = 0;
  /** Places taken before the columns change; null when there is nothing to animate. */
  private places: { columns: boolean; positions: Map<string, Place> } | null = null;
  /** Where the floating copy was let go: the dropped item starts there instead of its slot. */
  private released: { id: string; x: number; y: number } | null = null;
  private readonly settling = new Map<string, Animation>();

  constructor() {
    effect(() => {
      const columns = this.columns(),
        disabled = this.disabled(),
        reorder = this.reorderColumns();
      if (
        this.drag &&
        (disabled || columns !== this.drag.columns || (this.drag.column && !reorder))
      )
        this.finish(true);
    });
    // Component effects run before the template updates, so this still sees the old places
    // when the application mutates `columns` outside `request()`.
    effect(() => {
      this.columns();
      if (!this.places) {
        const reordered =
          this.reorderColumns() &&
          this.sections().some(
            (section, i) => section.dataset['columnId'] !== this.columns()[i]?.id,
          );
        this.places = this.takePlaces(reordered);
      }
    });
    // Cards settle into their new places. Measured before the focus effect below can scroll the
    // board, started after it.
    afterRenderEffect({
      earlyRead: () => {
        this.columns();
        // Read so that a drop the application ignored also clears `released`.
        this.dragging();
        const shifts = this.takeShifts();
        this.places = null;
        this.released = null;
        return shifts;
      },
      read: (shifts) => this.settle(shifts()),
    });
    afterRenderEffect(() => {
      this.columns();
      const id = this.pendingFocus;
      if (!id) return;
      const column = typeof id !== 'string';
      const item = column ? this.sections()[id.toIndex] : this.cardElement(id);
      if (column && this.columns()[id.toIndex]?.id !== id.columnId) {
        this.pendingFocus = null;
        return;
      }
      if (!item) return;
      this.pendingFocus = null;
      const active = this.host.ownerDocument.activeElement;
      const lost = !active || active === this.host.ownerDocument.body || !active.isConnected;
      if (!lost && !this.host.contains(active)) return;
      if (!column && item.contains(active)) return;
      const target =
        item.querySelector<HTMLElement>(
          column ? '.vd-kanban__column-move:not(:disabled)' : '.vd-kanban__move:not(:disabled)',
        ) ?? item;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    });
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => this.finish(false));
    afterNextRender(() => {
      // Non-passive so a lifted card stops the page from scrolling under the finger; the
      // long-press context menu is suppressed while a touch drag is pending or active.
      const touchMove = (event: TouchEvent) => {
        if (this.drag?.touch && this.drag.active) event.preventDefault();
      };
      const contextMenu = (event: Event) => {
        if (this.drag?.touch) event.preventDefault();
      };
      const click = (event: Event) => {
        if (!this.suppressClick) return;
        this.suppressClick = false;
        event.preventDefault();
        event.stopPropagation();
      };
      this.host.addEventListener('touchmove', touchMove, { passive: false });
      this.host.addEventListener('contextmenu', contextMenu);
      this.host.addEventListener('click', click, true);
      destroyRef.onDestroy(() => {
        this.host.removeEventListener('touchmove', touchMove);
        this.host.removeEventListener('contextmenu', contextMenu);
        this.host.removeEventListener('click', click, true);
      });
    });
  }

  protected moveTo(cardId: string, columnId: string, index: number): void {
    if (this.disabled() || !this.valid() || this.drag) return;
    this.request(
      vdKanbanMoveRequest(
        this.columns(),
        cardId,
        { columnId, index },
        'menu',
        this.enforceLimits(),
      ),
    );
  }

  private request(move: VdKanbanMove | null): void {
    if (!move) return;
    // Capture card coordinates before emitting `cardMove` so FLIP settling never races
    // with synchronous host updates or popover dismissal.
    this.places = this.takePlaces();
    const columns = this.columns();
    const target = columns.find((column) => column.id === move.toColumnId)!;
    const card = columns.find((c) => c.id === move.fromColumnId)!.cards[move.fromIndex];
    const total = target.cards.length + (move.fromColumnId === move.toColumnId ? 0 : 1);
    this.pendingFocus = move.cardId;
    this.announce(this.t().movedText(card.label, target.title, move.toIndex + 1, total));
    this.cardMove.emit(move);
  }

  protected moveColumn(fromIndex: number, toIndex: number, method: VdKanbanMove['method']): void {
    const columns = this.columns();
    if (
      this.disabled() ||
      !this.reorderColumns() ||
      this.drag ||
      !this.valid() ||
      !vdKanbanCanReorder(columns, fromIndex, toIndex)
    )
      return;
    const column = columns[fromIndex];
    const move = { columnId: column.id, fromIndex, toIndex, method };
    this.places = this.takePlaces(true);
    this.pendingFocus = move;
    const action = toIndex < fromIndex ? this.t().earlierText : this.t().laterText;
    this.announce(this.t().columnMovedText(column.title, action, toIndex + 1, columns.length));
    this.columnMove.emit(move);
  }

  protected start(event: PointerEvent, column: VdKanbanColumn<T>, card?: T): void {
    this.suppressClick = false;
    if (column.locked || card?.locked || (!card && !this.reorderColumns())) return;
    if (!event.isPrimary || event.button !== 0 || this.disabled() || !this.valid() || this.drag)
      return;
    const handle = event.currentTarget as HTMLElement;
    const element = card ? handle : handle.parentElement!;
    // Links, buttons and fields inside the card keep their own behavior (the card itself
    // matches [tabindex], so it is excluded).
    const touch = event.pointerType === 'touch';
    // On touch a long press may start on a link too: a short tap still follows it.
    const hit = (event.target as Element | null)?.closest(
      card && touch ? INTERACTIVE_TOUCH : INTERACTIVE,
    );
    if (hit && hit !== element && element.contains(hit)) return;
    if (typeof element.setPointerCapture !== 'function') return;
    this.drag = {
      pointer: event.pointerId,
      element,
      columns: this.columns(),
      id: card ? card.id : column.id,
      column: !card,
      label: card ? card.label : column.title,
      touch,
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      active: false,
      timer: null,
      ghost: null,
      offsetX: 0,
      offsetY: 0,
      scroll: 0,
      frame: null,
    };
    if (touch) {
      // No preventDefault: a swipe must still scroll. Holding still picks the card up.
      const drag = this.drag;
      drag.timer = setTimeout(() => {
        drag.timer = null;
        if (this.drag !== drag) return;
        try {
          element.setPointerCapture(drag.pointer);
        } catch {
          this.finish(false);
          return;
        }
        this.activate(drag);
      }, LONG_PRESS_MS);
      return;
    }
    try {
      element.setPointerCapture(event.pointerId);
    } catch {
      this.drag = null;
      return;
    }
    event.preventDefault();
  }

  protected pointerMove(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || drag.pointer !== event.pointerId) return;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    const distance = Math.hypot(event.clientX - drag.x, event.clientY - drag.y);
    if (!drag.active) {
      // Touch moving before the long press is a scroll; mouse needs a small dead zone.
      if (drag.touch) {
        if (distance > TOUCH_SLOP) this.finish(false);
        return;
      }
      if (event.buttons === 0) {
        this.finish(false);
        return;
      }
      if (distance < 4) return;
      this.activate(drag);
    }
    this.track(drag);
  }

  protected end(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || drag.pointer !== event.pointerId) return;
    const drop = drag.active ? this.target(event.clientX, event.clientY) : null;
    if (drop) {
      this.released = {
        id: drag.id,
        x: drag.lastX - drag.offsetX,
        y: drag.lastY - drag.offsetY,
      };
    }
    this.suppressClick = drag.active;
    this.finish(drag.active && !drop);
    if (drop) {
      if (drag.column)
        this.moveColumn(
          drag.columns.findIndex((c) => c.id === drag.id),
          drop.index,
          'pointer',
        );
      else
        this.request(
          vdKanbanMoveRequest(this.columns(), drag.id, drop, 'pointer', this.enforceLimits()),
        );
    }
  }

  protected pointerCancel(event: PointerEvent): void {
    // Touch capture may transfer from a child to the lifted item.
    if (event.type === 'lostpointercapture' && event.target !== this.drag?.element) return;
    if (event.pointerId === this.drag?.pointer) this.finish(!!this.drag?.active);
  }

  protected key(event: KeyboardEvent): void {
    if (!this.drag || event.isComposing) return;
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
      }
      this.finish(true);
    }
  }

  /** A floating copy follows the pointer while the original holds its place. */
  private activate(drag: Drag): void {
    drag.active = true;
    const { element } = drag;
    // Focus lets Escape/Tab reach the board (pointerdown was prevented for mouse).
    if (drag.column || !element.contains(this.host.ownerDocument.activeElement))
      element.focus({ preventScroll: true });
    const rect = element.getBoundingClientRect();
    drag.offsetX = drag.x - rect.left;
    drag.offsetY = drag.y - rect.top;
    const ghost = element.cloneNode(true) as HTMLElement;
    ghost.querySelectorAll('[popover]').forEach((node) => node.remove());
    ghost
      .querySelectorAll('[data-card-id]')
      .forEach((node) => node.removeAttribute('data-card-id'));
    ghost.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
    for (const name of [
      'data-card-id',
      'data-column-id',
      'aria-labelledby',
      'data-dragging',
      'data-drop',
      'tabindex',
    ])
      ghost.removeAttribute(name);
    ghost.classList.add('vd-kanban__ghost');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    ghost.style.setProperty('inline-size', `${rect.width}px`);
    ghost.setAttribute('popover', 'manual');
    this.host.append(ghost);
    ghost.showPopover?.();
    drag.ghost = ghost;
    this.dragging.set(drag);
    this.track(drag);
  }

  /** Moves the floating copy, updates the drop marker and edge auto-scroll. */
  private track(drag: Drag): void {
    const ghost = drag.ghost;
    if (ghost) {
      // Physical viewport coordinates; the copy is anchored at the inline start, so RTL
      // measures from the right edge.
      const rtl =
        this.host.ownerDocument.defaultView?.getComputedStyle(this.host).direction === 'rtl';
      const left = drag.lastX - drag.offsetX;
      const x = rtl
        ? left + ghost.offsetWidth - this.host.ownerDocument.documentElement.clientWidth
        : left;
      ghost.style.setProperty('--vd-kanban-ghost-x', `${x}px`);
      ghost.style.setProperty('--vd-kanban-ghost-y', `${drag.lastY - drag.offsetY}px`);
    }
    this.drop.set(this.target(drag.lastX, drag.lastY));
    const scroller = this.host.querySelector<HTMLElement>('.vd-kanban__columns');
    if (!scroller) return;
    const rect = scroller.getBoundingClientRect();
    drag.scroll = drag.lastX < rect.left + EDGE ? -1 : drag.lastX > rect.right - EDGE ? 1 : 0;
    if (drag.scroll && drag.frame === null) {
      const view = this.host.ownerDocument.defaultView;
      const step = () => {
        if (this.drag !== drag || !drag.scroll || !view) {
          drag.frame = null;
          return;
        }
        scroller.scrollBy({ left: drag.scroll * EDGE_STEP, behavior: 'instant' });
        this.drop.set(this.target(drag.lastX, drag.lastY));
        drag.frame = view.requestAnimationFrame(step);
      };
      drag.frame = view?.requestAnimationFrame(step) ?? null;
    }
  }

  /** Column and insertion index under the pointer, with the card that shows the marker. */
  private target(x: number, y: number): Drop | null {
    const drag = this.drag;
    if (!drag) return null;
    const sections = this.sections();
    const index = vdKanbanColumnAt(
      x,
      sections.map((s) => s.getBoundingClientRect()),
    );
    if (index < 0) return null;
    const section = sections[index];
    const rect = section.getBoundingClientRect();
    if (y < rect.top || y > rect.bottom) return null;
    const columnId = drag.columns[index].id;
    if (drag.column) {
      const from = drag.columns.findIndex((c) => c.id === drag.id);
      if (!vdKanbanCanReorder(drag.columns, from, index)) return null;
      return { columnId, index, cardId: null, edge: index < from ? 'before' : 'after' };
    }
    const others = Array.from(
      section.querySelectorAll<HTMLElement>('.vd-kanban__card[data-card-id]'),
    ).filter((el) => el.dataset['cardId'] !== drag.id);
    const at = vdKanbanInsertIndex(
      y,
      others.map((el) => el.getBoundingClientRect()),
    );
    if (
      !vdKanbanMoveRequest(
        drag.columns,
        drag.id,
        { columnId, index: at },
        'pointer',
        this.enforceLimits(),
      )
    )
      return null;
    const marker = others[at] ?? others[others.length - 1] ?? null;
    return {
      columnId,
      index: at,
      cardId: marker?.dataset['cardId'] ?? null,
      edge: marker ? (others[at] ? 'before' : 'after') : null,
    };
  }

  private finish(announce: boolean): void {
    const drag = this.drag;
    this.drag = null;
    this.dragging.set(null);
    this.drop.set(null);
    if (!drag) return;
    if (drag.timer !== null) clearTimeout(drag.timer);
    if (drag.frame !== null) this.host.ownerDocument.defaultView?.cancelAnimationFrame(drag.frame);
    drag.ghost?.remove();
    if (drag.element.hasPointerCapture?.(drag.pointer))
      drag.element.releasePointerCapture(drag.pointer);
    if (announce && drag.active) this.announce(this.t().canceledText(drag.label));
  }

  private sections(): HTMLElement[] {
    return Array.from(
      this.host.querySelectorAll<HTMLElement>('.vd-kanban__column[data-column-id]'),
    );
  }

  private cardElements(): HTMLElement[] {
    return Array.from(this.host.querySelectorAll<HTMLElement>('.vd-kanban__card[data-card-id]'));
  }

  private columnOf(card: HTMLElement): string {
    return card.closest<HTMLElement>('.vd-kanban__column')?.dataset['columnId'] ?? '';
  }

  private takePlaces(columns = false) {
    const cards = columns ? this.sections() : this.cardElements();
    if (!cards.length || !this.settleTiming()) return null;
    const places = new Map<string, Place>();
    for (const card of cards) {
      const id = card.dataset[columns ? 'columnId' : 'cardId']!;
      const { left, top } = card.getBoundingClientRect();
      const from = this.released?.id === id ? this.released : { x: left, y: top };
      places.set(id, { x: from.x, y: from.y, column: this.columnOf(card) });
    }
    return { columns, positions: places };
  }

  private takeShifts(): Shift[] {
    const places = this.places;
    if (!places) return [];
    // A card caught mid-way starts from where it was; its resting place is measured without it.
    this.settling.forEach((animation) => animation.cancel());
    this.settling.clear();
    const shifts: Shift[] = [];
    const { columns, positions } = places;
    for (const card of columns ? this.sections() : this.cardElements()) {
      const id = card.dataset[columns ? 'columnId' : 'cardId']!;
      const from = positions.get(id);
      if (!from) continue;
      const { left, top } = card.getBoundingClientRect();
      const x = from.x - left;
      const y = from.y - top;
      if (Math.abs(x) < 1 && Math.abs(y) < 1) continue;
      shifts.push({ card, id, x, y, above: from.column !== this.columnOf(card) });
    }
    return shifts;
  }

  private settle(shifts: readonly Shift[]): void {
    const timing = shifts.length ? this.settleTiming() : null;
    if (!timing) return;
    for (const { card, id, x, y, above } of shifts) {
      const layer = above ? { zIndex: 1 } : {};
      const animation = card.animate(
        [
          { translate: `${x}px ${y}px`, ...layer },
          { translate: '0px 0px', ...layer },
        ],
        timing,
      );
      this.settling.set(id, animation);
      animation.onfinish = () => {
        if (this.settling.get(id) === animation) this.settling.delete(id);
      };
    }
  }

  /** Motion tokens as animation timing; null when motion is off (reduced motion zeroes them). */
  private settleTiming(): KeyframeAnimationOptions | null {
    const view = this.host.ownerDocument.defaultView;
    if (!view || typeof this.host.animate !== 'function') return null;
    const style = view.getComputedStyle(this.host);
    const value = style.getPropertyValue('--vd-duration-slow').trim();
    const duration = parseFloat(value) * (value.endsWith('ms') ? 1 : 1000);
    if (!(duration > 0)) return null;
    return { duration, easing: style.getPropertyValue('--vd-ease-out').trim() || 'ease-out' };
  }

  private announce(text: string): void {
    this.messages.set([{ serial: ++this.serial, text }]);
  }

  private cardElement(id: string): HTMLElement | null {
    return this.cardElements().find((el) => el.dataset['cardId'] === id) ?? null;
  }
}

export const VD_KANBAN = [VdKanban, VdKanbanCard, VdKanbanColumnHeader] as const;
