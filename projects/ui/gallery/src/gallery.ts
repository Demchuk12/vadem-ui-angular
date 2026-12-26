import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  inject,
  input,
  model,
  signal,
  viewChildren,
} from '@angular/core';
import { VdButton } from '@vadem/ui/button';
import { VdDialog, VdDialogClose } from '@vadem/ui/dialog';
import { VdIcon } from '@vadem/ui/icon';
import { vdRovingTarget } from '@vadem/ui/keyboard';
import { VD_LOCALE, vdLocaleEn } from '@vadem/ui/locale';
import { boundedIndex, swipeKey } from './core/gallery';

interface GalleryItem {
  src: string;
  alt: string;
  thumbnail?: string;
  caption?: string;
}

@Component({
  selector: 'vd-gallery',
  imports: [VdDialog, VdDialogClose, VdButton, VdIcon],
  host: { class: 'vd-gallery', '(keydown)': 'key($event)' },
  template: `
    @if (items().length) {
      <ul role="list" class="vd-gallery__grid">
        @for (item of items(); track $index) {
          <li>
            <button
              #thumb
              type="button"
              class="vd-gallery__thumb"
              aria-haspopup="dialog"
              (click)="index.set($index)"
            >
              <img loading="lazy" [src]="item.thumbnail ?? item.src" [alt]="item.alt" />
            </button>
          </li>
        }
      </ul>
      <dialog
        vdDialog
        class="vd-gallery__viewer"
        [attr.aria-label]="t.title"
        [open]="current() !== null"
        (closed)="close()"
      >
        <div class="vd-gallery__bar">
          <span role="status">{{
            current() === null ? '' : t.positionText(current()! + 1, items().length)
          }}</span>
          <button
            vdButton
            iconOnly
            variant="ghost"
            autofocus
            vdDialogClose
            [attr.aria-label]="t.closeLabel"
          >
            <vd-icon name="x" />
          </button>
        </div>
        @for (image of images(); track image.state) {
          <figure
            [attr.data-state]="image.state()"
            (touchstart)="start($event)"
            (touchend)="finish($event)"
            (touchcancel)="origin = null"
          >
            <div class="vd-gallery__stage">
              <span role="status">{{
                image.state() === 'loading'
                  ? t.loadingText
                  : image.state() === 'error'
                    ? t.errorText
                    : ''
              }}</span>
              <img
                [hidden]="image.state() !== 'ready'"
                [src]="image.item.src"
                [alt]="image.item.alt"
                (load)="image.state.set('ready')"
                (error)="image.state.set('error')"
              />
            </div>
            @if (image.item.caption) {
              <figcaption>
                <bdi>{{ image.item.caption }}</bdi>
              </figcaption>
            }
          </figure>
        }
        <div class="vd-gallery__steps">
          <button
            vdButton
            iconOnly
            [attr.aria-label]="t.previousLabel"
            [attr.aria-disabled]="current() === 0 || null"
            (click)="step(-1)"
          >
            <vd-icon name="chevron-left" />
          </button>
          <button
            vdButton
            iconOnly
            [attr.aria-label]="t.nextLabel"
            [attr.aria-disabled]="current() === items().length - 1 || null"
            (click)="step(1)"
          >
            <vd-icon name="chevron-right" />
          </button>
        </div>
        @for (neighbour of neighbours(); track $index) {
          <img hidden alt="" [src]="neighbour.src" />
        }
      </dialog>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class VdGallery {
  readonly items = input.required<readonly GalleryItem[]>();
  readonly index = model<number | null>(null);
  protected readonly t = inject(VD_LOCALE).gallery ?? vdLocaleEn.gallery!;
  protected readonly current = computed(() => boundedIndex(this.index(), this.items().length));
  private readonly disabled = computed(() => this.items().map(() => false));
  protected readonly images = computed(() => {
    const i = this.current();
    return i === null
      ? []
      : [{ item: this.items()[i], state: signal<'loading' | 'ready' | 'error'>('loading') }];
  });
  protected readonly neighbours = computed(() => {
    const i = this.current();
    return i === null ? [] : [this.items()[i - 1], this.items()[i + 1]].filter(Boolean);
  });
  private readonly thumbs = viewChildren<ElementRef<HTMLButtonElement>>('thumb');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected origin: Touch | null = null;
  private last: number | null = null;

  constructor() {
    afterRenderEffect(() => {
      const i = this.current();
      if (i !== this.index()) this.index.set(i);
      if (i !== null) this.last = i;
      else {
        this.origin = null;
        if (!this.items().length) this.last = null;
      }
    });
  }

  protected close(): void {
    // The dialog can close before the last step has rendered.
    const last = this.current() ?? this.last;
    this.index.set(null);
    if (last !== null) this.thumbs()[last]?.nativeElement.focus();
    this.last = null;
  }

  protected step(delta: number): void {
    const i = this.current();
    if (i !== null) this.index.set(boundedIndex(i + delta, this.items().length));
  }

  protected key(event: KeyboardEvent): void {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (this.move(event.key)) event.preventDefault();
  }

  private move(key: string): boolean {
    const i = this.current();
    if (i === null) return false;
    const next = vdRovingTarget(key, i, this.disabled(), {
      orientation: 'horizontal',
      loop: false,
      dir: this.host.matches(':dir(rtl)') ? 'rtl' : 'ltr',
    });
    if (next === null) return false;
    this.index.set(next);
    return true;
  }

  protected start(event: TouchEvent): void {
    // On a zoomed page a horizontal drag pans the image.
    const zoomed = (this.host.ownerDocument.defaultView?.visualViewport?.scale ?? 1) > 1;
    this.origin = event.touches.length === 1 && !zoomed ? event.touches[0] : null;
  }

  protected finish(event: TouchEvent): void {
    const end = event.changedTouches[0];
    const from = this.origin;
    this.origin = null;
    if (!from || event.touches.length || !end) return;
    const key = swipeKey(end.clientX - from.clientX, end.clientY - from.clientY);
    if (key) this.move(key);
  }
}
