import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  input,
  model,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { VdIcon } from '@vadem/ui/icon';
import { vdTexts } from '@vadem/ui/locale';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[vdRowToggle]',
  imports: [VdIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    type: 'button',
    class: 'vd-table__toggle',
    '[attr.aria-expanded]': 'expanded()',
    '[attr.aria-controls]': 'expanded()?vdRowToggle():null',
    '(click)': 'expanded.set(!expanded())',
  },
  template: `<vd-icon name="chevron-down" /><ng-content
      ><span class="vd-visually-hidden">{{ texts().toggleLabel }}</span></ng-content
    >`,
})
export class VdRowToggle {
  readonly vdRowToggle = input.required<string>();
  readonly expanded = model(false);
  protected readonly texts = vdTexts('table', { toggleLabel: signal(undefined) });
}

@Directive({ selector: 'tr[vdRowDetail]', host: { class: 'vd-table__detail' } })
export class VdRowDetail {}
