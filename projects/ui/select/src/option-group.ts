import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  contentChildren,
  inject,
  input,
} from '@angular/core';
import { vdUniqueId } from '@vadem/ui/field';
import { VD_LISTBOX } from './listbox-host';
import { VdOption } from './option';

/** Named option group inside select, combobox, or multi-select. Specs: select.md, multi-select.md. */
@Component({
  selector: 'vd-option-group',
  template: `
    <span class="vd-option-group__label" [id]="labelId" aria-hidden="true">{{ label() }}</span>
    <ng-content />
  `,
  host: {
    class: 'vd-option-group',
    role: 'group',
    '[attr.aria-labelledby]': 'labelId',
    '[hidden]': '!hasVisibleOptions()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class VdOptionGroup {
  readonly label = input.required<string>();

  protected readonly labelId = vdUniqueId('vd-option-group');
  private readonly host = inject(VD_LISTBOX);
  private readonly options = contentChildren(VdOption, { descendants: true });

  protected readonly hasVisibleOptions = computed(() =>
    this.options().some((option) => this.host.isVisible(option)),
  );
}
