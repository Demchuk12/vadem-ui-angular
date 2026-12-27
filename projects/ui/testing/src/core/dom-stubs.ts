interface PatchedProperty {
  target: object;
  key: PropertyKey;
  previous: PropertyDescriptor | undefined;
}

function patch(
  patches: PatchedProperty[],
  target: object,
  key: PropertyKey,
  descriptor: PropertyDescriptor,
): void {
  patches.push({
    target,
    key,
    previous: Object.getOwnPropertyDescriptor(target, key),
  });
  Object.defineProperty(target, key, descriptor);
}

function toggleEvent(
  EventCtor: typeof Event,
  type: 'beforetoggle' | 'toggle',
  oldState: 'open' | 'closed',
  newState: 'open' | 'closed',
  cancelable: boolean,
): Event {
  return Object.assign(new EventCtor(type, { cancelable }), { oldState, newState });
}

function supportsPopoverOpenSelector(doc: Document): boolean {
  try {
    doc.createElement('div').matches(':popover-open');
    return true;
  } catch {
    return false;
  }
}

/**
 * Installs minimal Popover API and `<dialog>` stand-ins for DOM environments that lack them
 * (such as jsdom). Existing native implementations are left untouched. Returns a restore function.
 */
export function vdInstallDomStubs(document?: Document): () => void {
  const doc = document ?? globalThis.document;
  if (!doc) return () => undefined;

  const view = (doc.defaultView ?? globalThis) as typeof globalThis;
  const htmlProto = view.HTMLElement?.prototype;
  const elementProto = view.Element?.prototype;
  const dialogProto = view.HTMLDialogElement?.prototype;
  const EventCtor = view.Event ?? Event;

  const patches: PatchedProperty[] = [];
  const openPopovers = new WeakSet<Element>();
  const returnValues = new WeakMap<Element, string>();

  const needsShow = !!htmlProto && typeof htmlProto.showPopover !== 'function';
  const needsHide = !!htmlProto && typeof htmlProto.hidePopover !== 'function';
  const needsToggle = !!htmlProto && typeof htmlProto.togglePopover !== 'function';
  const needsPopoverState = needsShow || needsHide;

  if (htmlProto && (needsShow || needsHide || needsToggle)) {
    const show = function (this: HTMLElement): void {
      if (openPopovers.has(this)) return;
      const before = toggleEvent(EventCtor, 'beforetoggle', 'closed', 'open', true);
      this.dispatchEvent(before);
      if (before.defaultPrevented) return;
      openPopovers.add(this);
      this.dispatchEvent(toggleEvent(EventCtor, 'toggle', 'closed', 'open', false));
    };

    const hide = function (this: HTMLElement): void {
      if (!openPopovers.has(this)) return;
      this.dispatchEvent(toggleEvent(EventCtor, 'beforetoggle', 'open', 'closed', false));
      openPopovers.delete(this);
      this.dispatchEvent(toggleEvent(EventCtor, 'toggle', 'open', 'closed', false));
    };

    const toggle = function (this: HTMLElement, options?: boolean | { force?: boolean }): boolean {
      const force = typeof options === 'boolean' ? options : options?.force;
      const isOpen = this.matches(':popover-open');
      const wantOpen = force === undefined ? !isOpen : force;
      if (wantOpen && !isOpen) this.showPopover();
      else if (!wantOpen && isOpen) this.hidePopover();
      return this.matches(':popover-open');
    };

    if (needsShow) {
      patch(patches, htmlProto, 'showPopover', {
        configurable: true,
        writable: true,
        value: show,
      });
    }
    if (needsHide) {
      patch(patches, htmlProto, 'hidePopover', {
        configurable: true,
        writable: true,
        value: hide,
      });
    }
    if (needsToggle) {
      patch(patches, htmlProto, 'togglePopover', {
        configurable: true,
        writable: true,
        value: toggle,
      });
    }
  }

  if (elementProto && (needsPopoverState || !supportsPopoverOpenSelector(doc))) {
    const originalMatches = elementProto.matches;
    patch(patches, elementProto, 'matches', {
      configurable: true,
      writable: true,
      value(this: Element, selector: string): boolean {
        if (selector === ':popover-open') return openPopovers.has(this);
        return originalMatches.call(this, selector);
      },
    });
  }

  if (elementProto && typeof elementProto.scrollIntoView !== 'function') {
    patch(patches, elementProto, 'scrollIntoView', {
      configurable: true,
      writable: true,
      value: () => undefined,
    });
  }

  if (dialogProto) {
    if (!('open' in dialogProto)) {
      patch(patches, dialogProto, 'open', {
        configurable: true,
        get(this: HTMLDialogElement): boolean {
          return this.hasAttribute('open');
        },
        set(this: HTMLDialogElement, value: boolean): void {
          if (value) this.setAttribute('open', '');
          else this.removeAttribute('open');
        },
      });
    }
    if (!('returnValue' in dialogProto)) {
      patch(patches, dialogProto, 'returnValue', {
        configurable: true,
        get(this: HTMLDialogElement): string {
          return returnValues.get(this) ?? '';
        },
        set(this: HTMLDialogElement, value: string): void {
          returnValues.set(this, String(value));
        },
      });
    }
    if (typeof dialogProto.showModal !== 'function') {
      patch(patches, dialogProto, 'showModal', {
        configurable: true,
        writable: true,
        value(this: HTMLDialogElement): void {
          if (!this.hasAttribute('open')) this.setAttribute('open', '');
        },
      });
    }
    if (typeof dialogProto.show !== 'function') {
      patch(patches, dialogProto, 'show', {
        configurable: true,
        writable: true,
        value(this: HTMLDialogElement): void {
          if (!this.hasAttribute('open')) this.setAttribute('open', '');
        },
      });
    }
    if (typeof dialogProto.close !== 'function') {
      patch(patches, dialogProto, 'close', {
        configurable: true,
        writable: true,
        value(this: HTMLDialogElement, returnValue?: string): void {
          if (!this.hasAttribute('open')) return;
          this.removeAttribute('open');
          if (returnValue !== undefined) this.returnValue = String(returnValue);
          this.dispatchEvent(new EventCtor('close'));
        },
      });
    }
  }

  let restored = false;
  return () => {
    if (restored) return;
    restored = true;
    for (let i = patches.length - 1; i >= 0; i--) {
      const { target, key, previous } = patches[i];
      if (previous) Object.defineProperty(target, key, previous);
      else Reflect.deleteProperty(target, key);
    }
  };
}
