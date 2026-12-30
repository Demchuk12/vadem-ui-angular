import { InjectionToken } from '@angular/core';
import type { VdOption } from './option';
import type { OptionRow } from './core/items';

/** What an option needs from the select, combobox, or multi-select that owns it. */
export interface VdListboxHost<T = unknown> {
  optionDisabled(option: OptionRow<T>): boolean;
  optionContentRevision(): number;
  isSelected(option: OptionRow<T>): boolean;
  isActive(option: OptionRow<T>): boolean;
  isVisible(option: OptionRow<T>): boolean;
  choose(option: OptionRow<T>): void;
  hover(option: OptionRow<T>): void;
  register(option: VdOption<T>): () => void;
}

export const VD_LISTBOX = new InjectionToken<VdListboxHost>('VD_LISTBOX');
