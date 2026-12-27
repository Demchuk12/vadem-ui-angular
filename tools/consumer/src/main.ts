import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { VD_VERSION } from '@vadem/ui';
import { VdButton } from '@vadem/ui/button';
import { provideVdLocale, vdLocaleUk } from '@vadem/ui/locale';
import { VdToasterOutlet } from '@vadem/ui/toast';
import { OrderDetail } from './app/order-detail/order-detail';
import { OrderForm } from './app/order-form/order-form';
import { Orders } from './app/orders/orders';
import { SignIn } from './app/sign-in/sign-in';
import { ProfileForm } from './profile-form';
import { SelectLifecycle } from './select-lifecycle';

type GeneratedScreen = 'none' | 'list' | 'record' | 'form' | 'sign-in';

@Component({
  selector: 'app-root',
  imports: [
    OrderDetail,
    OrderForm,
    Orders,
    ProfileForm,
    SelectLifecycle,
    SignIn,
    VdButton,
    VdToasterOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main>
      <h1>Vadem package consumer</h1>
      <p data-testid="version">{{ version }}</p>
      <app-profile-form />
      <app-select-lifecycle />
      <section aria-labelledby="generated-screens-title" data-testid="generated-screens">
        <h2 id="generated-screens-title">Згенеровані екрани</h2>
        <div>
          <button vdButton type="button" (click)="activeScreen.set('list')">List</button>
          <button vdButton type="button" (click)="activeScreen.set('record')">Record</button>
          <button vdButton type="button" (click)="activeScreen.set('form')">Form</button>
          <button vdButton type="button" (click)="activeScreen.set('sign-in')">Sign in</button>
          <button vdButton type="button" (click)="activeScreen.set('none')">Hide</button>
        </div>
        @switch (activeScreen()) {
          @case ('list') {
            <app-orders />
          }
          @case ('record') {
            <app-order-detail />
          }
          @case ('form') {
            <app-order-form />
          }
          @case ('sign-in') {
            <app-sign-in />
          }
        }
      </section>
    </main>
    <vd-toaster />
  `,
})
class App {
  protected readonly version = VD_VERSION;
  protected readonly activeScreen = signal<GeneratedScreen>('none');
}

bootstrapApplication(App, { providers: [provideVdLocale(vdLocaleUk)] }).catch(console.error);
