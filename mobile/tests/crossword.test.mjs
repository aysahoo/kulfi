import assert from 'node:assert/strict';
import test from 'node:test';

import { dailyIndex, formatTime, recordWin, restore } from '../src/lib/crossword/daily.ts';
import { buildBoard, newGame, play, progress } from '../src/lib/crossword/engine.ts';
import { puzzles } from '../src/lib/crossword/puzzles.ts';

const board = buildBoard(puzzles[0]);
const type = (game, letter) => play(board, game, { type: 'type', letter });

test('all 30 daily puzzles can be solved by typing or by revealing letters', () => {
  assert.equal(puzzles.length, 30);
  assert.equal(new Set(puzzles.map(p => p.rows.join(''))).size, 30);
  assert.equal(new Set(puzzles.map(p => p.prompt)).size, 30);
  for (const puzzle of puzzles) {
    const b = buildBoard(puzzle);
    assert.equal(b.words.length, 6);
    const starts = [...new Set(b.words.map(w => w.cells[0]))].sort((x, y) => x - y);
    for (const word of b.words) {
      assert.equal(word.number, starts.indexOf(word.cells[0]) + 1);
      assert.ok(word.clue.trim());
    }
    for (const reveal of [true, false]) {
      let game = newGame(b);
      const count = b.solution.replaceAll('.', '').length;
      for (let i = 0; i < count; i++) {
        const before = progress(b, game);
        assert.ok(!before.locked.has(game.cell));
        const next = play(b, game, reveal ? { type: 'reveal' } : { type: 'type', letter: b.solution[game.cell] });
        const after = progress(b, next);
        assert.equal(next.partner, after.solved.length > before.solved.length ? 3 - game.partner : game.partner);
        game = next;
      }
      assert.ok(progress(b, game).complete, puzzle.theme);
      assert.equal(game.hints, reveal ? count : 0);
      assert.equal(play(b, game, { type: 'erase' }), game);
    }
  }
});

test('reject missing clues and isolated squares', () => {
  assert.throws(() => buildBoard({ ...puzzles[0], clues: {} }));
  assert.throws(() => buildBoard({ rows: ['DOG..', '.....', '.....', '.....', '....X'], clues: { DOG: 'Pet' }, theme: 'Pets' }));
});

test('switch directions at a crossing and wrap clue navigation', () => {
  const start = newGame(board);
  const down = play(board, start, { type: 'select', cell: 0 });
  assert.equal(board.words[down.word].direction, 'Down');
  const filled = type(down, 'W');
  assert.equal(filled.cell, 5);
  assert.equal(filled.letters[0], 'W');
  const last = play(board, start, { type: 'move', delta: -1 });
  assert.equal(last.word, board.words.length - 1);
  assert.equal(play(board, last, { type: 'move', delta: 1 }).word, 0);
});

test('erase, check, reveal and protect solved crossings', () => {
  let game = type(newGame(board), 'Q');
  game = play(board, game, { type: 'erase' });
  assert.equal(game.letters[0], '');
  game = play(board, type(game, 'T'), { type: 'check' });
  assert.equal(game.checked, true);
  assert.equal(game.hints, 1);
  assert.equal(play(board, game, { type: 'check' }), game);
  game = play(board, game, { type: 'select', cell: 0 });
  game = play(board, game, { type: 'reveal' });
  assert.equal(game.letters[0], 'W');
  assert.equal(game.hints, 2);
  assert.equal(play(board, game, { type: 'erase' }).letters[0], 'W');
  game = type(type(game, 'E'), 'B');
  assert.equal(game.partner, 2);
  assert.equal(progress(board, game).solved.length, 1);
  game = play(board, game, { type: 'select', cell: 0 });
  assert.equal(game.cell, 5);
  assert.equal(type(game, 'X').letters[0], 'W');
});

test('rotate by local date across month, year and leap day boundaries', () => {
  assert.equal(dailyIndex('2026-12-31', 30), 29);
  assert.equal(dailyIndex('2027-01-01', 30), 0);
  assert.equal(dailyIndex('2027-01-31', 30), 0);
  const win = recordWin({ lastWin: '2028-02-28', streak: 2 }, '2028-02-29');
  assert.equal(win.streak, 3);
  assert.equal(recordWin(win, '2028-02-29').streak, 3);
  assert.equal(recordWin(win, '2028-03-01').streak, 4);
  assert.equal(recordWin(win, '2028-03-02').streak, 1);
  assert.equal(formatTime(124), '02:04');
});

test('resume same-day progress, reset on a new day and discard broken saves', () => {
  const start = newGame(board);
  const saved = { game: type(start, 'W'), date: '2027-01-01', lastWin: '2026-12-31', streak: 4, seconds: 37 };
  assert.deepEqual(restore(board, saved.date, start, JSON.parse(JSON.stringify(saved))), saved);
  const tomorrow = restore(board, '2027-01-02', start, saved);
  assert.equal(tomorrow.game, start);
  assert.equal(tomorrow.seconds, 0);
  assert.equal(tomorrow.streak, 4);
  assert.equal(restore(board, saved.date, start, { ...saved, game: { ...start, cell: 999 } }).game, start);
});

test('a wrong full guess can be corrected without losing the turn', () => {
  let game = [...'WEX'].reduce(type, newGame(board));
  assert.equal(game.partner, 1);
  assert.equal(game.cell, 2);
  game = play(board, game, { type: 'erase' });
  assert.deepEqual(game.letters.slice(0, 3), ['W', 'E', '']);
  game = type(game, 'B');
  assert.equal(game.partner, 2);
  assert.equal(progress(board, game).solved.length, 1);
});

test('a revealed crossing can still switch between unfinished entries', () => {
  const game = play(board, newGame(board), { type: 'reveal' });
  const switched = play(board, game, { type: 'select', cell: 0 });
  assert.equal(board.words[switched.word].direction, 'Down');
  assert.equal(switched.cell, 5);
});
