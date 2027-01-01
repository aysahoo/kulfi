import test from 'node:test';
import assert from 'node:assert/strict';
import { boardLayout, boxes, edges, newMatch, draw, position, rematch, restoreMatch } from '../src/lib/boxes.ts';

test('every box has four edges and every edge borders one or two boxes', () => {
  assert.equal(boxes.length, 9);
  assert.equal(edges.length, 24);
  for (const { sides } of boxes) assert.equal(new Set(sides).size, 4);
  for (const { id, vertical, row, col } of edges) {
    const axis = vertical ? col : row;
    assert.equal(boxes.filter(b => b.sides.includes(id)).length, axis === 0 || axis === 3 ? 1 : 2);
  }
});

test('only an open edge changes turns and closing a box gives another turn', () => {
  const first = draw(newMatch(), 0);
  assert.equal(position(first).turn, 2);
  for (const id of [0, -1, 24, 2.5, NaN]) assert.equal(draw(first, id), first);
  const closed = [3, 12, 13].reduce(draw, first);
  const result = position(closed);
  assert.equal(result.turn, 2);
  assert.equal(result.owners[0], 2);
  assert.equal(result.earned, 1);
  assert.equal(position(draw(closed, 1)).turn, 1);
  assert.deepEqual(first.moves, [0]);
});

test('one shared line can score two boxes, including after restore', () => {
  const partial = [0, 1, 3, 4, 12, 14].reduce(draw, newMatch());
  const saved = restoreMatch(JSON.parse(JSON.stringify(partial)));
  assert.deepEqual(position(saved), position(partial));
  const result = position(draw(saved, 13));
  assert.equal(result.earned, 2);
  assert.deepEqual(result.scores, { 1: 2, 2: 0 });
  assert.equal(result.turn, 1);
});

test('all 24 moves end the game, preserve results and alternate rematch starters', () => {
  for (const starter of [1, 2]) {
    const final = edges.reduce((game, edge) => draw(game, edge.id), newMatch(starter));
    const result = position(restoreMatch(JSON.parse(JSON.stringify(final))));
    assert.equal(result.scores[1] + result.scores[2], 9);
    assert.ok(result.scores[result.winner] >= 5);
    assert.equal(draw(final, 0), final);
    assert.deepEqual(rematch(final), newMatch(starter === 1 ? 2 : 1));
  }
});

test('invalid saves reset safely', () => {
  for (const saved of [null, {}, { starter: 3, moves: [] }, { starter: 2, moves: [4, 4] },
    { starter: 2, moves: [-1] }, { starter: 2, moves: ['1'] }]) assert.deepEqual(restoreMatch(saved), newMatch());
});

test('every line has a distinct touch target on compact and large screens', () => {
  for (const [width, height] of [[320, 568], [360, 650], [390, 760], [768, 1024]]) {
    const { targets, side } = boardLayout(width, height);
    assert.ok(side <= width);
    assert.equal(targets.length, 24);
    targets.forEach((a, i) => {
      assert.ok(a.width >= 44 && a.height >= 44);
      assert.ok(a.left + a.width <= side && a.top + a.height <= side);
      for (const b of targets.slice(i + 1)) {
        assert.ok(a.left + a.width <= b.left || b.left + b.width <= a.left ||
          a.top + a.height <= b.top || b.top + b.height <= a.top);
      }
    });
  }
});

test('visible dots align with the score and footer margins on both sides', () => {
  for (const width of [320, 360, 375, 390, 393, 414, 430, 440, 768]) {
    const { contentWidth, side, step } = boardLayout(width, 844);
    const left = (width - side) / 2 + 22 - 9;
    const right = width - ((width - side) / 2 + 22 + 3 * step + 9);
    assert.equal(left, right);
    assert.equal(left, (width - contentWidth) / 2);
    if (width <= 440) assert.ok(Math.abs(left - 20) <= 1);
  }
});
