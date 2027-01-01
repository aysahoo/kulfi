export type Puzzle = {
  theme: string;
  prompt: string;
  rows: string[];
  clues: Record<string, string>;
};

export type Entry = {
  direction: 'Across' | 'Down';
  number: number;
  clue: string;
  cells: number[];
};

export const size = 5;

// Number shared starts once, in reading order. Both directions use the same cell indices.
export function buildBoard(puzzle: Puzzle) {
  const { rows, clues } = puzzle;
  if (rows.length !== size || rows.some(row => !/^[A-Z.]{5}$/.test(row))) throw Error('Invalid grid');
  const solution = rows.join('');
  const numbers = new Map<number, number>();
  const words: Entry[] = [];
  const seen = new Set<string>();
  const open = (i: number) => !!solution[i] && solution[i] !== '.';
  for (let i = 0; i < solution.length; i++) {
    if (!open(i)) continue;
    for (const direction of ['Across', 'Down'] as const) {
      const across = direction === 'Across';
      const step = across ? 1 : size;
      if ((!across || i % size !== 0) && open(i - step)) continue;
      const cells = [i];
      for (let j = i + step; open(j) && (!across || j % size !== 0); j += step) cells.push(j);
      if (cells.length === 1) continue;
      const answer = cells.map(cell => solution[cell]).join('');
      if (cells.length < 3 || !clues[answer] || seen.has(answer)) throw Error(`Invalid entry: ${answer}`);
      seen.add(answer);
      if (!numbers.has(i)) numbers.set(i, numbers.size + 1);
      words.push({ direction, cells, number: numbers.get(i)!, clue: clues[answer] });
    }
  }
  const connected = new Set(words[0]?.cells);
  for (let pass = 0; pass < words.length; pass++) {
    for (const word of words) {
      if (word.cells.some(cell => connected.has(cell))) word.cells.forEach(cell => connected.add(cell));
    }
  }
  if (!words.length || seen.size !== Object.keys(clues).length || connected.size !== solution.replaceAll('.', '').length) {
    throw Error(`Disconnected grid or unmatched clues in ${puzzle.theme}`);
  }
  words.sort((a, b) => a.direction === b.direction ? a.number - b.number : a.direction === 'Across' ? -1 : 1);
  return { solution, words, numbers };
}

export type Board = ReturnType<typeof buildBoard>;

export function newGame(board: Board) {
  return {
    letters: Array<string>(size * size).fill(''),
    word: 0,
    cell: board.words[0].cells[0],
    partner: 1,
    hints: 0,
    revealed: [] as number[],
    checked: false,
  };
}

export type Game = ReturnType<typeof newGame>;
export type Action =
  | { type: 'select'; cell: number }
  | { type: 'move'; delta: 1 | -1 }
  | { type: 'type'; letter: string }
  | { type: 'erase' | 'reveal' | 'check' };

export function progress(board: Board, game: Game) {
  const locked = new Set(game.revealed);
  const solved = board.words.filter(word => word.cells.every(i => game.letters[i] === board.solution[i]));
  solved.forEach(word => word.cells.forEach(i => locked.add(i)));
  return { locked, solved, complete: solved.length === board.words.length };
}

export function play(board: Board, game: Game, action: Action): Game {
  const { words, solution } = board;
  const { word, cell, letters } = game;
  const { locked, solved, complete } = progress(board, game);
  if (complete) return game;
  const current = words[word];
  const editable = current.cells.filter(i => !locked.has(i));

  if (action.type === 'select') {
    const choices = words.filter(w => w.cells.includes(action.cell) && !solved.includes(w));
    if (!choices.length) return game;
    const next = choices.includes(current) && cell !== action.cell && !locked.has(action.cell) ? current : choices.find(w => w !== current) ?? current;
    const selected = locked.has(action.cell)
      ? next.cells.find(i => !letters[i]) ?? next.cells.find(i => !locked.has(i))!
      : action.cell;
    return { ...game, word: words.indexOf(next), cell: selected, checked: false };
  }

  // A completed word and all its crossings stay fixed for the other player.
  function advance(state: Game, delta: number) {
    const { solved, locked } = progress(board, state);
    for (let offset = 1; offset <= words.length; offset++) {
      const index = (word + delta * offset + words.length) % words.length;
      if (solved.includes(words[index])) continue;
      const free = words[index].cells.filter(i => !locked.has(i));
      return { ...state, word: index, cell: free.find(i => !state.letters[i]) ?? free[0], checked: false };
    }
    return state;
  }

  if (action.type === 'move') return advance(game, action.delta);
  if (action.type === 'check') {
    if (game.checked || !editable.some(i => letters[i])) return game;
    return { ...game, checked: true, hints: game.hints + 1 };
  }

  const next = { ...game, letters: [...letters], checked: false };
  if (action.type === 'erase') {
    const target = letters[cell] && !locked.has(cell) ? cell : editable.filter(i => i < cell && letters[i]).pop();
    if (target === undefined) return game;
    next.letters[target] = '';
    next.cell = target;
    return next;
  }

  const candidates = [...editable.filter(i => i >= cell), ...editable.filter(i => i < cell)];
  const reveal = action.type === 'reveal';
  const target = reveal ? candidates.find(i => letters[i] !== solution[i]) : candidates[0];
  if (target === undefined) return game;
  if (reveal) {
    next.letters[target] = solution[target];
    next.revealed = [...game.revealed, target];
    next.hints++;
  } else if (action.type === 'type' && /^[A-Z]$/.test(action.letter)) {
    next.letters[target] = action.letter;
  } else return game;

  if (progress(board, next).solved.length > solved.length) {
    return advance({ ...next, partner: 3 - game.partner }, 1);
  }
  const remaining = [...editable.filter(i => i > target), ...editable.filter(i => i < target)];
  // When a full guess misses, keep backspace on the last letter typed.
  next.cell = remaining.find(i => !next.letters[i]) ?? (reveal ? remaining[0] : target);
  return next;
}
