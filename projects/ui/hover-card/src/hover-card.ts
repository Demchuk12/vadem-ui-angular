import { Directive, ElementRef, afterRenderEffect, inject, input } from '@angular/core';
import { vdUniqueId } from '@vadem/ui/field';
import type { VdPopoverPlacement } from '@vadem/ui/popover';
import { HoverIntent } from './core/intent';

@Directive({
  selector: '[vdHoverCard]',
  exportAs: 'vdHoverCard',
  host: {
    class: 'vd-popover vd-hover-card',
    popover: 'manual',
    '[attr.data-placement]': 'placement()',
  },
})
export class VdHoverCard {
  readonly placement = input<VdPopoverPlacement>('bottom');
  readonly el: HTMLElement = inject(ElementRef).nativeElement;
}

@Directive({ selector: 'a[vdHoverCardTrigger]' })
export class VdHoverCardTrigger {
  readonly vdHoverCardTrigger = input.required<VdHoverCard>();

  constructor() {
    const link: HTMLAnchorElement = inject(ElementRef).nativeElement;
    const anchor = '--' + vdUniqueId('vd-hover-card');
    afterRenderEffect((cleanup) => {
      const panel = this.vdHoverCardTrigger().el;
      if (!panel.showPopover) return;
      const doc = link.ownerDocument;
      const controller = new AbortController();
      const options = { signal: controller.signal };
      link.style.setProperty('anchor-name', anchor);
      panel.style.setProperty('position-anchor', anchor);
      const open = () => panel.matches(':popover-open');
      const intent = new HoverIntent((show) => {
        if (show === open()) return;
        if (!show) panel.hidePopover();
        else if (panel.isConnected) panel.showPopover();
      });
      const dismiss = () => intent.dismiss();
      for (const el of [link, panel]) {
        el.addEventListener('pointerenter', (e) => intent.pointer(true, e.pointerType), options);
        el.addEventListener('pointerleave', (e) => intent.pointer(false, e.pointerType), options);
        el.addEventListener(
          'focusin',
          () => {
            if (el === panel || open() || link.matches(':focus-visible')) intent.focus(true);
          },
          options,
        );
        el.addEventListener(
          'focusout',
          (e) => {
            const next = e.relatedTarget instanceof Node ? e.relatedTarget : null;
            if (!link.contains(next) && !panel.contains(next)) intent.focus(false);
          },
          options,
        );
      }
      link.addEventListener('pointerdown', dismiss, options);
      link.addEventListener('click', dismiss, options);
      doc.addEventListener(
        'keydown',
        (e) => {
          if (e.key !== 'Escape') return;
          if (open() && panel.contains(doc.activeElement)) link.focus({ preventScroll: true });
          dismiss();
        },
        options,
      );
      const observer =
        typeof IntersectionObserver === 'undefined'
          ? null
          : new IntersectionObserver(([entry]) => {
              if (!entry.isIntersecting) dismiss();
            });
      observer?.observe(link);
      cleanup(() => {
        controller.abort();
        observer?.disconnect();
        dismiss();
        link.style.removeProperty('anchor-name');
        panel.style.removeProperty('position-anchor');
      });
    });
  }
}
export const VD_HOVER_CARD = [VdHoverCard, VdHoverCardTrigger] as const;
