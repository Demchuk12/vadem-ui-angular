import { InjectionToken } from '@angular/core';
import type { VdOption } from './option';

/** What an option needs from the select, combobox, or multi-select that owns it. */
export interface VdListboxHost<T = unknown> {
  optionDisabled(option: VdOption<T>): boolean;
  optionContentRevision(): number;
  isSelected(option: VdOption<T>): boolean;
  isActive(option: VdOption<T>): boolean;
  isVisible(option: VdOption<T>): boolean;
  choose(option: VdOption<T>): void;
  hover(option: VdOption<T>): void;
  register(option: VdOption<T>): () => void;
}

export const VD_LISTBOX = new InjectionToken<VdListboxHost>('VD_LISTBOX');
