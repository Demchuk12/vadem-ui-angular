import { TestBed } from '@angular/core/testing';
import { VdKanban, VdKanbanColumnMove, vdKanbanApplyColumnMove } from '@vadem/ui/kanban';
import { vdLocaleEn, vdLocaleProvider } from '@vadem/ui/locale';

const columns = [
  { id: 'a', title: 'Draft', cards: [{ id: 'a', label: 'First' }] },
  { id: 'b', title: 'Review', limit: 0, cards: [] },
];

function setup() {
  TestBed.configureTestingModule({
    providers: [
      vdLocaleProvider({
        ...vdLocaleEn,
        kanban: {
          ...vdLocaleEn.kanban,
          earlierText: undefined,
          laterText: undefined,
          limitedCountText: undefined,
          fullText: undefined,
        },
      }),
    ],
  });
  const fixture = TestBed.createComponent(VdKanban);
  fixture.componentRef.setInput('columns', columns);
  fixture.componentRef.setInput('reorderColumns', true);
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const moves: VdKanbanColumnMove[] = [];
  fixture.componentInstance.columnMove.subscribe((move) => moves.push(move));
  return { fixture, root, moves };
}

it('requests column order and restores focus only after the host applies it', () => {
  const { root, fixture, moves } = setup();
  const button = root.querySelector<HTMLElement>('.vd-kanban__column-move')!;
  button.scrollIntoView = () => undefined;
  const items = root.querySelectorAll<HTMLButtonElement>('header [role=menuitem]');
  expect(items[0].getAttribute('aria-disabled')).toBe('true');
  expect(items[3].getAttribute('aria-disabled')).toBe('true');
  items[1].click();
  fixture.detectChanges();
  expect(moves).toEqual([{ columnId: 'a', fromIndex: 0, toIndex: 1, method: 'menu' }]);
  expect(root.querySelector('section')?.dataset['columnId']).toBe('a');
  expect(root.querySelector('[role=status]')?.textContent).toContain('Draft: Move later');
  fixture.componentRef.setInput('columns', vdKanbanApplyColumnMove(columns, moves[0]));
  fixture.detectChanges();
  TestBed.tick();
  expect(root.querySelector('section')?.dataset['columnId']).toBe('b');
  expect(document.activeElement).toBe(button);
});

it('falls back to English for an older locale and enforces zero only when enabled', () => {
  const { root, fixture } = setup();
  const item = root.querySelector<HTMLButtonElement>('li [role=menuitem]:last-child')!;
  expect(root.querySelector('[data-limit] .vd-kanban__title')?.textContent).toContain(
    '0 cards out of 0',
  );
  expect(item.hasAttribute('aria-disabled')).toBe(false);
  fixture.componentRef.setInput('enforceLimits', true);
  fixture.detectChanges();
  expect(item.getAttribute('aria-disabled')).toBe('true');
  expect(item.getAttribute('aria-label')).toBe('Review, Limit reached');
});

it('shares the lift threshold, suppresses the trailing click and distinguishes equal card and column IDs', () => {
  const { fixture, root, moves } = setup();
  const [source, target] = Array.from(root.querySelectorAll('section'));
  const header = source.querySelector('header')!;
  source.setPointerCapture = () => undefined;
  for (const [index, section] of [source, target].entries()) {
    section.getBoundingClientRect = () => new DOMRect(index * 200, 0, 200, 200);
  }
  root.querySelector<HTMLElement>('.vd-kanban__columns')!.getBoundingClientRect = () =>
    new DOMRect(0, 0, 400, 200);
  function pointer(type: string, clientX: number) {
    header.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        pointerId: 1,
        pointerType: 'mouse',
        isPrimary: true,
        button: 0,
        buttons: 1,
        clientX,
        clientY: 10,
      }),
    );
    fixture.detectChanges();
  }
  pointer('pointerdown', 100);
  pointer('pointermove', 103);
  expect(root.querySelector('.vd-kanban__ghost')).toBeNull();
  pointer('pointermove', 300);
  expect(root.querySelectorAll('[data-dragging]')).toHaveLength(1);
  expect(source.hasAttribute('data-dragging')).toBe(true);
  expect(target.getAttribute('data-drop')).toBe('after');
  pointer('pointerup', 300);
  expect(moves).toEqual([{ columnId: 'a', fromIndex: 0, toIndex: 1, method: 'pointer' }]);
  expect(header.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))).toBe(
    false,
  );
  expect(header.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))).toBe(
    true,
  );
});
