import { DestroyRef, inject, signal } from '@angular/core';

export function remoteSearch(emit: (query: string) => void, enabled: () => boolean) {
  const pending = signal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastQuery: string | undefined;

  function cancel() {
    clearTimeout(timer);
    pending.set(false);
  }

  function send(query: string) {
    if (query === lastQuery) return;
    lastQuery = query;
    emit(query);
  }

  inject(DestroyRef).onDestroy(cancel);
  return {
    pending: pending.asReadonly(),
    cancel,
    open: () => send(''),
    close() {
      cancel();
      lastQuery = undefined;
    },
    search(text: string) {
      cancel();
      const query = text.trim();
      if (query === lastQuery) return;
      pending.set(true);
      timer = setTimeout(() => {
        pending.set(false);
        if (enabled()) send(query);
      }, 250);
    },
  };
}
