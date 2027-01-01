import assert from 'node:assert/strict';
import test from 'node:test';
import { drop, newMatch, position, rematch, restoreMatch } from '../src/lib/four.ts';

const play = moves => moves.reduce(drop, newMatch());

test('pieces stack, and invalid or full columns never cost a turn', () => {
  const match = play([2, 2, 2, 2, 2, 2]);
  const { board, turn } = position(match);
  assert.equal(board[2], 1);
  assert.equal(board[9], 2);
  assert.equal(turn, 1);
  for (const col of [-1, 7, 2, 1.5, NaN]) assert.equal(drop(match, col), match);
});

for (const [name, moves] of Object.entries({
  horizontal: [0, 0, 1, 1, 2, 2, 3],
  vertical: [0, 1, 0, 1, 0, 1, 0],
  rising: [0, 1, 1, 2, 4, 2, 2, 3, 4, 3, 5, 3, 3],
  falling: [6, 5, 5, 4, 2, 4, 4, 3, 2, 3, 1, 3, 3],
})) {
  test(name + ' win highlights four pieces and stops play', () => {
    const match = play(moves);
    assert.equal(match.moves.length, moves.length);
    const result = position(match);
    assert.equal(result.winner, 1);
    assert.equal(result.winning.size, 4);
    assert.equal(drop(match, 5), match);
    assert.deepEqual(restoreMatch(match), match);
    assert.deepEqual(restoreMatch({ ...match, moves: [...moves, 5] }), newMatch());
  });
}

test('full board without a line is a draw', () => {
  const pair = [0, 2, 1, 3, 4, 6, 5, 0, 2, 1, 3, 4, 6, 5];
  const full = play([...pair, ...pair, ...pair]);
  assert.equal(full.moves.length, 42);
  assert.equal(position(full).winner, null);
  assert.ok(position(full).finished);
});

test('resume preserves turns, rematches alternate and bad saves reset', () => {
  const second = rematch(newMatch());
  assert.equal(position(second).turn, 2);
  assert.deepEqual(rematch(second), newMatch());
  assert.deepEqual(restoreMatch(drop(second, 4)), { starter: 2, moves: [4] });
  for (const bad of [undefined, {}, { starter: 2, moves: [7] }, { starter: 1, moves: Array(7).fill(0) }]) {
    assert.deepEqual(restoreMatch(bad), newMatch());
  }
});
