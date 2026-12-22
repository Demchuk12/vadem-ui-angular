import { Directive } from '@angular/core';
import { vdLocaleProvider, vdLocaleUk } from '@vadem/ui/locale';

/**
 * Ukrainian examples inside the English gallery: the names that components bring themselves
 * ("Previous month", "Increase") follow the language of the marked element.
 */
@Directive({
  // The attribute is the marker: a second one could drift away from it.
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: '[lang="uk"]',
  providers: [vdLocaleProvider(vdLocaleUk)],
})
export class DemoUkrainian {}
