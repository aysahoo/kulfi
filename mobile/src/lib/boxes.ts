export const size = 3;
export type Player = 1 | 2;
export type Match = { starter: Player; moves: number[] };

// Horizontal lines first, then vertical lines, each in row-major order.
const axisCount = size * (size + 1);
export const edges = Array.from({ length: axisCount * 2 }, (_, id) => {
  const vertical = id >= axisCount;
  const index = id % axisCount;
  const columns = vertical ? size + 1 : size;
  return { id, vertical, row: Math.floor(index / columns), col: index % columns };
});

// Align the visible outer dots with the score badges. The invisible parts
// of the 44 pt line targets can extend into the page padding.
export const gutter = 20;
export const dotRadius = 9;
export const overhang = 22 - dotRadius;

export function boardLayout(width: number, height: number) {
  const minBoard = 44 + size * 88;
  const reservedHeight = 48 + 44 + 56 + 3 * gutter + 2 * (gutter - overhang);
  const available = Math.min(434, width, Math.max(minBoard,
    Math.min(width - 2 * (gutter - overhang), height - reservedHeight)));
  const step = Math.floor((available - 44) / size);
  const targets = edges.map(({ row, col, vertical }) => ({
    top: row * step + (vertical ? 44 : 0),
    left: col * step + (vertical ? 0 : 44),
    width: vertical ? 44 : step - 44,
    height: vertical ? step - 44 : 44,
  }));
  const side = step * size + 44;
  return { step, side, contentWidth: side - 2 * overhang, targets };
}

export const boxes = Array.from({ length: size * size }, (_, id) => {
  const row = Math.floor(id / size);
  const col = id % size;
  const left = axisCount + row * (size + 1) + col;
  return { row, col, sides: [id, id + size, left, left + 1] };
});

export function newMatch(starter: Player = 1): Match {
  return { starter, moves: [] };
}

function validEdge(id: number) {
  return Number.isInteger(id) && id >= 0 && id < edges.length;
}

export function restoreMatch(saved?: Match): Match {
  if (!saved || (saved.starter !== 1 && saved.starter !== 2) ||
    !Array.isArray(saved.moves) || saved.moves.length > edges.length ||
    !saved.moves.every(validEdge) || new Set(saved.moves).size !== saved.moves.length) return newMatch();
  return saved;
}

export function draw(match: Match, id: number): Match {
  if (!validEdge(id) || match.moves.includes(id)) return match;
  return { ...match, moves: [...match.moves, id] };
}

// Replaying at most 24 moves keeps scores and turns consistent after resume.
export function position({ starter, moves }: Match) {
  const lines = Array<Player | undefined>(edges.length).fill(undefined);
  const owners = Array<Player | undefined>(boxes.length).fill(undefined);
  const scores = { 1: 0, 2: 0 };
  let turn = starter;
  let earned = 0;
  for (const id of moves) {
    lines[id] = turn;
    earned = 0;
    boxes.forEach(({ sides }, i) => {
      if (!owners[i] && sides.every(side => lines[side])) {
        owners[i] = turn;
        scores[turn]++;
        earned++;
      }
    });
    if (!earned) turn = turn === 1 ? 2 : 1;
  }
  const winner: Player | undefined = moves.length === edges.length ? (scores[1] > scores[2] ? 1 : 2) : undefined;
  return { lines, owners, scores, turn, earned, winner };
}

export function rematch(match: Match) {
  return newMatch(match.starter === 1 ? 2 : 1);
}
