import assert from 'node:assert/strict';
import test from 'node:test';

import { recordWin, streakSummary } from '../src/lib/crossword/daily.ts';
import { selectedFlame } from '../src/lib/streak-rewards.ts';

test('only earned flame colors can be selected or restored', () => {
  for (const [name, goal] of [['Rose', 30], ['Violet', 60]]) {
    assert.equal(selectedFlame(goal - 1, name).name, 'Classic');
    assert.equal(selectedFlame(goal, name).name, name);
    assert.equal(selectedFlame(goal + 1, name).name, name);
  }
  assert.equal(selectedFlame(60, 'Rose').name, 'Rose');
  assert.equal(selectedFlame(60, undefined).name, 'Classic');
  assert.equal(selectedFlame(60, 'unknown').name, 'Classic');
});

test('a new run retains earned colors without unlocking the next reward early', () => {
  const prior = { lastWin: '2027-03-01', streak: 29 };
  const earned = recordWin(prior, '2027-03-02');
  const reset = recordWin(JSON.parse(JSON.stringify(earned)), '2027-03-05');
  const summary = streakSummary(reset, '2027-03-05');
  assert.equal(summary.days, 1);
  assert.equal(selectedFlame(summary.best, 'Rose').name, 'Rose');
  assert.equal(selectedFlame(summary.best, 'Violet').name, 'Classic');
});
