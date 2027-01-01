export const columns = 7;
export const rows = 6;
export type Player = 1 | 2;
export type Match = { starter: Player; moves: number[] };

export function newMatch(starter: Player = 1): Match {
  return { starter, moves: [] };
}

export function rematch(match: Match) {
  return newMatch(match.starter === 1 ? 2 : 1);
}

// Cells are numbered left to right, starting at the bottom of the board.
export function position(match: Match) {
  const board = Array<Player | null>(columns * rows).fill(null);
  const heights = Array<number>(columns).fill(0);
  let turn = match.starter;
  let last = -1;
  for (const col of match.moves) {
    last = heights[col]++ * columns + col;
    board[last] = turn;
    turn = turn === 1 ? 2 : 1;
  }

  const winning = new Set<number>();
  const owner = board[last];
  if (owner) {
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
      const line = [last];
      for (const sign of [-1, 1]) {
        let x = last % columns;
        let y = Math.floor(last / columns);
        while (true) {
          x += sign * dx;
          y += sign * dy;
          const cell = y * columns + x;
          if (x < 0 || x >= columns || board[cell] !== owner) break;
          line.push(cell);
        }
      }
      if (line.length >= 4) line.forEach(cell => winning.add(cell));
    }
  }
  const winner = winning.size ? owner : null;
  const finished = !!winner || match.moves.length === board.length;
  return { board, heights, turn, last, winning, winner, finished };
}

export function drop(match: Match, col: number): Match {
  if (!Number.isInteger(col) || col < 0 || col >= columns) return match;
  const { finished, heights } = position(match);
  if (finished || heights[col] === rows) return match;
  return { ...match, moves: [...match.moves, col] };
}

export function restoreMatch(saved: Match | undefined): Match {
  if (!saved || (saved.starter !== 1 && saved.starter !== 2) ||
      !Array.isArray(saved.moves) || saved.moves.length > columns * rows) return newMatch();
  let match = newMatch(saved.starter);
  for (const col of saved.moves) {
    const next = drop(match, col);
    if (next === match) return newMatch();
    match = next;
  }
  return match;
}
