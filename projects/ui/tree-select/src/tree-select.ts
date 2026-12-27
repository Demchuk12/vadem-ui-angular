import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  forwardRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { vdUniqueId } from '@vadem/ui/field';
import { VdIcon } from '@vadem/ui/icon';
import { vdTexts } from '@vadem/ui/locale';
import { VdPopover, VdPopoverTrigger } from '@vadem/ui/popover';
import type { VdSelectSize } from '@vadem/ui/select';
import { VdTree, ɵTreeControl } from '@vadem/ui/tree';

@Component({
  selector: 'vd-tree-select',
  imports: [VdIcon, VdPopover, VdPopoverTrigger],
  providers: [
    { provide: ɵTreeControl, useExisting: forwardRef(() => VdTreeSelect) },
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => VdTreeSelect), multi: true },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'vd-select vd-tree-select',
    '[attr.data-size]': 'size()',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-invalid]': 'showInvalid() ? "" : null',
    '[attr.data-open]': 'open() ? "" : null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '(focusout)': 'onFocusOut($event)',
    '(keydown.escape)': 'escape($event)',
  },
  template: `
    <button
      type="button"
      #trigger
      class="vd-select__trigger"
      [vdPopoverTrigger]="panel"
      aria-haspopup="tree"
      [id]="controlId || triggerId"
      [disabled]="isDisabled()"
      [attr.aria-label]="ariaLabel() ?? null"
      [attr.aria-labelledby]="ariaLabelledby() ?? null"
      [attr.aria-invalid]="showInvalid() || null"
      [attr.aria-describedby]="description()"
      (keydown.arrowdown)="openTree($event)"
      (keydown.arrowup)="openTree($event)"
    >
      <span
        #caption
        class="vd-select__value"
        [id]="valueId"
        [attr.data-placeholder]="labels().length ? null : ''"
      >
        <span
          #measure
          class="vd-tree-select__labels"
          [class.vd-tree-select__measure]="compact()"
          [attr.aria-hidden]="compact() || null"
          >{{ text() }}</span
        >
        @if (compact()) {
          {{ t().countText(labels().length) }}
        }
      </span>
      <vd-icon name="chevron-down" class="vd-select__chevron" />
    </button>
    @if (clearable() && labels().length) {
      <button
        class="vd-tree-select__clear"
        type="button"
        [disabled]="isDisabled()"
        [attr.aria-label]="t().clearLabel"
        (click)="clear()"
      >
        <vd-icon name="x" />
      </button>
    }
    <div
      vdPopover
      #panel="vdPopover"
      role="presentation"
      (beforetoggle)="beforeToggle($event)"
      (toggle)="onToggle()"
    >
      <ng-content select="ul[vdTree]" />
    </div>
  `,
})
export class VdTreeSelect<T extends ReadonlySet<string> = never> extends ɵTreeControl<T> {
  readonly placeholder = input('');
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly size = input<VdSelectSize>('md');
  readonly displayWith = input<(key: string) => string>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  protected readonly t = vdTexts('treeSelect', {
    countText: signal(undefined),
    clearLabel: signal(undefined),
  });
  protected readonly triggerId = vdUniqueId('vd-tree-select');
  protected readonly valueId = this.triggerId + '-value';
  protected readonly description = computed(() =>
    [this.field?.describedBy(), this.valueId].filter(Boolean).join(' '),
  );
  private readonly tree = contentChild(VdTree);
  private readonly panel = viewChild.required(VdPopover);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly caption = viewChild.required<ElementRef<HTMLElement>>('caption');
  private readonly measure = viewChild.required<ElementRef<HTMLElement>>('measure');
  protected readonly open = signal(false);
  protected readonly compact = signal(false);
  protected readonly labels = computed(() => {
    const tree = this.tree();
    const value = this.single();
    const keys = this.checkable()
      ? [...(tree?.checks().normalized ?? this.checked())]
      : value === null
        ? []
        : [value];
    const names = new Map(tree?.items().map((item) => [item.value(), item.label()]));
    return keys.map((key) => names.get(key) ?? this.displayWith()?.(key) ?? key);
  });
  protected readonly text = computed(() => this.labels().join(', ') || this.placeholder());

  constructor() {
    super();
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.fit());
      observer.observe(this.caption().nativeElement);
      observer.observe(this.measure().nativeElement);
      destroy.onDestroy(() => observer.disconnect());
    });
    afterRenderEffect(() => {
      this.fit();
      if (this.isDisabled() && this.open()) this.panel().hide();
    });
  }

  private fit(): void {
    this.compact.set(
      this.checkable() &&
        this.labels().length > 0 &&
        this.measure().nativeElement.scrollWidth > this.caption().nativeElement.clientWidth,
    );
  }

  protected beforeToggle(event: Event): void {
    const opening = (event as ToggleEvent).newState === 'open';
    this.open.set(opening);
    if (opening) this.tree()?.revealSelection();
    else this.tree()?.resetReveal();
  }

  protected onToggle(): void {
    if (!this.open() && !this.host.contains(this.host.ownerDocument.activeElement))
      this.markTouched();
  }

  protected openTree(event: Event): void {
    event.preventDefault();
    if (!this.open()) this.trigger().nativeElement.click();
  }

  protected escape(event: Event): void {
    if (!this.open()) return;
    event.preventDefault();
    event.stopPropagation();
    this.close();
  }

  private close(): void {
    this.panel().hide();
    this.trigger().nativeElement.focus();
  }

  override commit(value: string | null | ReadonlySet<string>): void {
    super.commit(value);
    if (!this.checkable()) this.close();
  }

  protected clear(): void {
    this.close();
    super.commit(this.checkable() ? new Set() : null);
  }

  protected onFocusOut(event: FocusEvent): void {
    if (event.relatedTarget && !this.host.contains(event.relatedTarget as Node)) {
      this.panel().hide();
      this.markTouched();
    } else if (!event.relatedTarget && !this.open()) this.markTouched();
  }
}
