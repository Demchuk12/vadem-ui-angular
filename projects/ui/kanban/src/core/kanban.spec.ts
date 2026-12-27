import {
  vdKanbanApplyColumnMove,
  vdKanbanLimit,
  vdKanbanLimitState,
  vdKanbanApplyMove,
  vdKanbanColumnAt,
  vdKanbanInsertIndex,
  vdKanbanMoveRequest,
  vdKanbanValid,
} from './kanban';

const card = (id: string) => ({ id, label: id.toUpperCase() });
const board = [
  { id: 'new', title: 'New', cards: [card('a'), card('b'), card('c')] },
  { id: 'won', title: 'Won', cards: [card('d')] },
  { id: 'lost', title: 'Lost', cards: [] },
];

describe('kanban core', () => {
  it('validates unique non-empty IDs across the board', () => {
    expect(vdKanbanValid(board)).toBe(true);
    expect(vdKanbanValid([...board, { id: 'x', title: 'X', cards: [card('a')] }])).toBe(false);
    expect(vdKanbanValid([{ id: ' ', title: '', cards: [] }])).toBe(false);
    expect(vdKanbanValid([board[0], board[0]])).toBe(false);
  });

  it('builds clamped move requests and rejects no-ops', () => {
    expect(vdKanbanMoveRequest(board, 'a', { columnId: 'new', index: 0 }, 'menu')).toBeNull();
    expect(vdKanbanMoveRequest(board, 'a', { columnId: 'new', index: 9 }, 'menu')).toEqual({
      cardId: 'a',
      fromColumnId: 'new',
      toColumnId: 'new',
      fromIndex: 0,
      toIndex: 2,
      method: 'menu',
    });
    expect(
      vdKanbanMoveRequest(board, 'b', { columnId: 'lost', index: 5 }, 'pointer')?.toIndex,
    ).toBe(0);
    expect(vdKanbanMoveRequest(board, 'zzz', { columnId: 'lost', index: 0 }, 'menu')).toBeNull();
    expect(vdKanbanMoveRequest(board, 'a', { columnId: 'nope', index: 0 }, 'menu')).toBeNull();
  });

  it('applies moves immutably and keeps untouched columns', () => {
    const next = vdKanbanApplyMove(board, { cardId: 'b', toColumnId: 'won', toIndex: 0 });
    expect(next[0].cards.map((c) => c.id)).toEqual(['a', 'c']);
    expect(next[1].cards.map((c) => c.id)).toEqual(['b', 'd']);
    expect(next[2]).toBe(board[2]);
    expect(board[0].cards).toHaveLength(3);
    const within = vdKanbanApplyMove(board, { cardId: 'a', toColumnId: 'new', toIndex: 2 });
    expect(within[0].cards.map((c) => c.id)).toEqual(['b', 'c', 'a']);
    expect(vdKanbanApplyMove(board, { cardId: 'zzz', toColumnId: 'won', toIndex: 0 })).toBe(board);
  });

  it('finds the insertion index and the column under the pointer', () => {
    const rects = [
      { top: 0, bottom: 40 },
      { top: 50, bottom: 90 },
    ];
    expect(vdKanbanInsertIndex(10, rects)).toBe(0);
    expect(vdKanbanInsertIndex(30, rects)).toBe(1);
    expect(vdKanbanInsertIndex(200, rects)).toBe(2);
    expect(vdKanbanInsertIndex(5, [])).toBe(0);
    const cols = [
      { left: 0, right: 100 },
      { left: 110, right: 210 },
    ];
    expect(vdKanbanColumnAt(150, cols)).toBe(1);
    expect(vdKanbanColumnAt(105, cols)).toBe(-1);
  });
});

describe('experimental kanban rules', () => {
  it.each([
    [0, 2, [1, 2, 0]],
    [2, 0, [2, 0, 1]],
  ] as const)('moves column %i to %i without cloning', (fromIndex, toIndex, order) => {
    const move = { columnId: board[fromIndex].id, fromIndex, toIndex, method: 'pointer' } as const;
    const next = vdKanbanApplyColumnMove(board, move);
    order.forEach((original, i) => expect(next[i]).toBe(board[original]));
    expect(vdKanbanApplyColumnMove(next, move)).toBe(next);
  });

  it.each([
    ['missing', 0, 1],
    ['new', 1, 2],
    ['new', 0, 0],
    ['new', 0, -1],
    ['new', 0, 3],
    ['new', 0, 1.5],
    ['won', 1, 2],
    ['new', 0, 1],
    ['lost', 2, 0],
  ] as const)(
    'ignores stale, invalid and locked moves %s %i to %i',
    (columnId, fromIndex, toIndex) => {
      const columns = [board[0], { ...board[1], locked: true }, board[2]];
      expect(
        vdKanbanApplyColumnMove(columns, { columnId, fromIndex, toIndex, method: 'menu' }),
      ).toBe(columns);
    },
  );

  it.each([
    [undefined, null, null],
    [-1, null, null],
    [NaN, null, null],
    [Infinity, null, null],
    [0.5, null, null],
    [0, 0, 'exceeded'],
    [1, 1, 'reached'],
    [2, 2, null],
  ] as const)('normalizes limit %s and applies it only on request', (limit, normalized, state) => {
    const target = { ...board[1], limit };
    expect(vdKanbanLimit(target)).toBe(normalized);
    expect(vdKanbanLimitState(target)).toBe(state);
    const move = (enforce: boolean) =>
      vdKanbanMoveRequest(
        [board[0], target],
        'a',
        { columnId: 'won', index: 1 },
        'pointer',
        enforce,
      );
    expect(move(false)).not.toBeNull();
    expect(move(true) === null).toBe(state !== null);
  });

  it.each([
    ['a', 'new', 1, false],
    ['a', 'lost', 0, false],
    ['b', 'new', 0, true],
    ['b', 'new', 2, true],
    ['b', 'won', 0, false],
    ['d', 'lost', 0, false],
    ['d', 'won', 1, false],
    ['b', 'lost', 0, true],
  ] as const)('checks %s into %s at %i', (cardId, columnId, index, allowed) => {
    const columns = [
      { ...board[0], limit: 2, cards: [{ ...card('a'), locked: true }, card('b'), card('c')] },
      { ...board[1], locked: true, cards: [card('d'), card('e')] },
      board[2],
    ];
    expect(!!vdKanbanMoveRequest(columns, cardId, { columnId, index }, 'menu', true)).toBe(allowed);
    expect(
      vdKanbanApplyMove(columns, { cardId, toColumnId: columnId, toIndex: index }) !== columns,
    ).toBe(allowed);
  });
});
