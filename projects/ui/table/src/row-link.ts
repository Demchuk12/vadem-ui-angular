import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: 'tr[vdRowLink]',
  host: { class: 'vd-table__row-link', '(click)': 'onClick($event)' },
})
export class VdRowLink {
  private readonly row = inject<ElementRef<HTMLTableRowElement>>(ElementRef).nativeElement;

  protected onClick(event: MouseEvent): void {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    if (
      (event.target as Element).closest(
        'a, button, input, select, textarea, label, summary, dialog, [role="menu"], [popover], .vd-combobox, .vd-multi-select, [contenteditable]:not([contenteditable="false"])',
      )
    )
      return;
    const selection = this.row.ownerDocument.getSelection();
    if (selection && !selection.isCollapsed) {
      for (let i = 0; i < selection.rangeCount; i++) {
        if (selection.getRangeAt(i).intersectsNode(this.row)) return;
      }
    }
    this.row.querySelector<HTMLAnchorElement>('a[href]')?.click();
  }
}
