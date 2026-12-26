import { VdToastStore } from './toast-store';

describe('VdToastStore', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const options = { max: 3, duration: 1000, exitDuration: 100 };

  it('adds toasts with defaults and auto-dismisses after the duration', () => {
    const store = new VdToastStore(options);
    const id = store.show({ title: 'Збережено' });
    expect(store.snapshot[0]).toMatchObject({
      id,
      variant: 'neutral',
      state: 'open',
      duration: 1000,
    });
    vi.advanceTimersByTime(1000);
    expect(store.snapshot[0].state).toBe('leaving');
    vi.advanceTimersByTime(100);
    expect(store.snapshot).toHaveLength(0);
  });

  it('gives action toasts more time and keeps Infinity toasts', () => {
    const store = new VdToastStore(options);
    store.show({ title: 'A', action: { label: 'Undo', onClick: () => undefined } });
    store.show({ title: 'B', duration: Infinity });
    expect(store.snapshot[0].duration).toBe(2000);
    vi.advanceTimersByTime(10_000);
    expect(store.snapshot.map((t) => t.title)).toEqual(['B']);
  });

  it('pauses and resumes with the remaining time', () => {
    const store = new VdToastStore(options);
    store.show({ title: 'A' });
    vi.advanceTimersByTime(600);
    store.pause();
    vi.advanceTimersByTime(5000);
    expect(store.snapshot[0].state).toBe('open');
    store.resume();
    vi.advanceTimersByTime(399);
    expect(store.snapshot[0].state).toBe('open');
    vi.advanceTimersByTime(1);
    expect(store.snapshot[0].state).toBe('leaving');
  });

  it('caps visible toasts; the oldest leaves first', () => {
    const store = new VdToastStore(options);
    ['1', '2', '3', '4'].forEach((title) => store.show({ title }));
    expect(store.snapshot.filter((t) => t.state === 'open').map((t) => t.title)).toEqual([
      '2',
      '3',
      '4',
    ]);
  });

  it('keeps a loading toast until it is updated in place', () => {
    const store = new VdToastStore(options);
    const id = store.show({ title: 'Saving', loading: true });
    store.show({ title: 'B', duration: Infinity });
    vi.advanceTimersByTime(10_000);
    expect(store.snapshot[0]).toMatchObject({ loading: true, state: 'open' });

    expect(store.update(id, { title: 'Saved', variant: 'success' })).toBe(id);
    expect(store.snapshot.map((t) => t.title)).toEqual(['Saved', 'B']);
    expect(store.snapshot[0]).toMatchObject({ loading: false, variant: 'success' });
    vi.advanceTimersByTime(999);
    expect(store.snapshot[0].state).toBe('open');
    vi.advanceTimersByTime(1);
    expect(store.snapshot[0].state).toBe('leaving');
  });

  it('drops the old timer when a running toast is updated', () => {
    const store = new VdToastStore(options);
    const id = store.show({ title: 'A' });
    vi.advanceTimersByTime(900);
    store.update(id, { title: 'B' });
    vi.advanceTimersByTime(999);
    expect(store.snapshot[0]).toMatchObject({ title: 'B', state: 'open' });
  });

  it('restarts the timer on update, also while paused', () => {
    const store = new VdToastStore(options);
    const id = store.show({ title: 'A' });
    vi.advanceTimersByTime(900);
    store.pause();
    store.update(id, { title: 'B' });
    vi.advanceTimersByTime(5000);
    store.resume();
    vi.advanceTimersByTime(999);
    expect(store.snapshot[0].state).toBe('open');
    vi.advanceTimersByTime(1);
    expect(store.snapshot[0].state).toBe('leaving');
  });

  it('shows the result as a new toast when the updated one is gone', () => {
    const store = new VdToastStore(options);
    const id = store.show({ title: 'Saving', loading: true });
    store.dismiss(id);
    const next = store.update(id, { title: 'Saved' });
    expect(next).not.toBe(id);
    expect(store.snapshot.find((t) => t.id === next)).toMatchObject({ state: 'open' });
  });

  it('caps finished toasts before loading ones', () => {
    const store = new VdToastStore(options);
    store.show({ title: 'Upload', loading: true });
    ['1', '2', '3'].forEach((title) => store.show({ title }));
    const open = store.snapshot.filter((t) => t.state === 'open').map((t) => t.title);
    expect(open).toEqual(['Upload', '2', '3']);
  });

  it('notifies subscribers and supports manual dismiss/remove', () => {
    const store = new VdToastStore(options);
    const seen: number[] = [];
    store.subscribe((t) => seen.push(t.length));
    const id = store.show({ title: 'A' });
    store.dismiss(id);
    store.remove(id);
    expect(seen).toEqual([0, 1, 1, 0]);
  });
});
