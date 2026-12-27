import {
  type EnvironmentProviders,
  InjectionToken,
  type Provider,
  type Signal,
  computed,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';
import { type VdLocale, vdLocaleEn } from './core/locale';

/** Active strings for Vadem components. English unless the application provides another. */
export const VD_LOCALE = new InjectionToken<VdLocale>('VD_LOCALE', {
  providedIn: 'root',
  factory: () => vdLocaleEn,
});

/** Application-wide component strings: `provideVdLocale(vdLocaleUk)` in bootstrap providers. */
export function provideVdLocale(locale: VdLocale): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: VD_LOCALE, useValue: locale }]);
}

/** The same, for one component subtree: `providers: [vdLocaleProvider(vdLocaleUk)]`. */
export function vdLocaleProvider(locale: VdLocale): Provider {
  return { provide: VD_LOCALE, useValue: locale };
}

type Section = Exclude<keyof VdLocale, 'code'>;
type Texts<S extends Section> = NonNullable<VdLocale[S]>;

/**
 * Resolves a component's text inputs against the active locale: an input that is set wins,
 * otherwise the locale entry of the same name, otherwise English (entries added after 1.0 are
 * optional in custom packs). Call in a field initializer (injection context).
 */
export function vdTexts<S extends Section, K extends keyof Texts<S>>(
  section: S,
  inputs: { [P in K]: Signal<Texts<S>[P] | undefined> },
): Signal<Required<Pick<Texts<S>, K>>> {
  type Resolved = Pick<Texts<S>, K>;
  const locale = inject(VD_LOCALE)[section] as Partial<Resolved> | undefined;
  const english = vdLocaleEn[section] as Resolved;
  return computed(() => {
    const resolved = {} as Resolved;
    for (const key of Object.keys(inputs) as K[]) {
      resolved[key] = inputs[key]() ?? locale?.[key] ?? english[key];
    }
    return resolved as Required<Resolved>;
  });
}
