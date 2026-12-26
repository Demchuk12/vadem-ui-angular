import { DOCUMENT, Location, isPlatformBrowser } from '@angular/common';
import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  EnvironmentInjector,
  Injectable,
  Injector,
  PLATFORM_ID,
  ViewContainerRef,
  ViewEncapsulation,
  createComponent,
  inject,
  input,
  reflectComponentType,
  viewChild,
  type InputSignalWithTransform,
  type Signal,
  type Type,
} from '@angular/core';
import { VdDialog, type VdDialogPlacement, type VdDialogSize } from './dialog';

export abstract class VdDialogRef<R = unknown> {
  abstract readonly result: Promise<R | undefined>;
  abstract close(result?: R): void;
}

type InputValue<T> =
  T extends Signal<infer Read>
    ? T extends InputSignalWithTransform<Read, infer Write>
      ? Write
      : never
    : never;

type SignalInputs<C> = {
  [K in keyof C as InputValue<C[K]> extends never ? never : K]?: InputValue<C[K]>;
};

export interface VdDialogOptions<C> {
  inputs?: SignalInputs<C>;
  size?: VdDialogSize;
  placement?: VdDialogPlacement;
  dismissible?: boolean;
  injector?: Injector;
}

@Component({
  selector: 'vd-dialog-host',
  imports: [VdDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <dialog vdDialog [size]="size()" [placement]="placement()" [dismissible]="dismissible()">
      <ng-container #slot />
    </dialog>
  `,
})
class DialogHost {
  readonly size = input<VdDialogSize>('md');
  readonly placement = input<VdDialogPlacement>('center');
  readonly dismissible = input(true);
  readonly dialog = viewChild.required(VdDialog);
  readonly slot = viewChild.required('slot', { read: ViewContainerRef });
}

@Injectable({ providedIn: 'root' })
export class VdDialogs {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly environment = inject(EnvironmentInjector);

  /** Server calls resolve to undefined without constructing the content. */
  open<C, R = unknown>(component: Type<C>, options: VdDialogOptions<C> = {}): VdDialogRef<R> {
    if (!this.browser) return { result: Promise.resolve(undefined), close: () => undefined };
    const parent = options.injector ?? this.environment;
    const owner = parent.get(DestroyRef);
    const app = this.environment.get(ApplicationRef);
    const doc = this.environment.get(DOCUMENT);
    const location = this.environment.get(Location);
    let resolve!: (value: R | undefined) => void;
    const result = new Promise<R | undefined>((done) => (resolve = done));
    const host = createComponent(DialogHost, {
      environmentInjector: this.environment,
      elementInjector: parent,
    });
    const element: HTMLElement = host.location.nativeElement;
    for (const key of ['size', 'placement', 'dismissible'] as const) {
      if (options[key] !== undefined) host.setInput(key, options[key]);
    }
    host.changeDetectorRef.detectChanges();
    const { dialog, slot } = host.instance;
    const panel = dialog();
    const native = element.querySelector('dialog')!;
    let closed = false;
    const finish = (value?: R) => {
      if (closed) return;
      closed = true;
      // Location iterates its live listener array during navigation.
      queueMicrotask(stopNavigation);
      if (!owner.destroyed) unregister();
      panel.close();
      resolve(value);
      const transitions =
        native.getAnimations?.().filter((animation) => 'transitionProperty' in animation) ?? [];
      void Promise.allSettled(transitions.map((animation) => animation.finished)).then(() =>
        host.destroy(),
      );
    };
    const ref: VdDialogRef<R> = { result, close: finish };
    const stopNavigation = location.onUrlChange(() => finish());
    const unregister = owner.onDestroy(() => finish());
    panel.closed.subscribe(() => finish());
    const injector = Injector.create({
      parent: slot().injector,
      providers: [{ provide: VdDialogRef, useValue: ref }],
    });
    host.onDestroy(() => {
      injector.destroy();
      element.remove();
    });
    try {
      const content = slot().createComponent(component, { injector });
      const inputs = reflectComponentType(component)?.inputs;
      for (const [key, value] of Object.entries(options.inputs ?? {})) {
        content.setInput(inputs?.find((i) => i.propName === key)?.templateName ?? key, value);
      }
      content.location.nativeElement.classList.add('vd-dialog__content');
      doc.body.append(element);
      app.attachView(host.hostView);
      if (!closed) panel.show();
      host.changeDetectorRef.detectChanges();
    } catch (error) {
      finish();
      throw error;
    }
    return ref;
  }
}
