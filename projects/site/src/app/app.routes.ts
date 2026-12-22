import { Routes } from '@angular/router';
import { provideVdLocale, vdLocaleUk } from '@vadem/ui/locale';

/** English at the root, Ukrainian under /uk; the page reads `lang` from route data. */
export const routes: Routes = [
  { path: '', loadComponent: () => import('./landing'), data: { lang: 'en' } },
  {
    path: 'uk',
    loadComponent: () => import('./landing'),
    data: { lang: 'uk' },
    // Names that components bring themselves (close, clear, chart table) follow the page.
    providers: [provideVdLocale(vdLocaleUk)],
  },
  { path: '**', redirectTo: '' },
];
