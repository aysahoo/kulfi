import assert from 'node:assert/strict';
import test from 'node:test';
import { dictionary } from '../src/lib/relay/dictionary.ts';
import { words, score, restoreRelay, submit, ended } from '../src/lib/relay/engine.ts';

const date = '2027-01-01';
const initial = restoreRelay(date, 0);

test('exact slots take precedence and repeated letters exhaust the available copies', () => {
  assert.deepEqual(score('ALLEY', 'APPLE'), ['exact', 'near', 'miss', 'near', 'miss']);
  assert.deepEqual(score('SHEEP', 'SWEET'), ['exact', 'miss', 'exact', 'exact', 'miss']);
  assert.deepEqual(score('EERIE', 'BEACH'), ['miss', 'exact', 'miss', 'miss', 'miss']);
});

test('each daily word ends the game when solved and stays solved on resume', () => {
  words.forEach((word, index) => {
    const game = restoreRelay(date, index);
    assert.equal(game.answer, word);
    const result = submit({ ...game, draft: word }, dictionary);
    assert.deepEqual(result.guesses, [word]);
    assert.ok(ended(result.guesses, result.answer));
    assert.equal(submit(result, dictionary), result);
    assert.deepEqual(restoreRelay(date, index, JSON.parse(JSON.stringify(result))), result);
  });
});

test('existing saves keep the active word, draft, turn order and completed results', () => {
  const saved = { date, round: 1, guesses: [['BEACH'], ['OCEAN']], draft: 'JU' };
  const resumed = restoreRelay(date, 0, saved);
  assert.deepEqual(resumed, { date, answer: 'WAVES', starter: 2, guesses: ['OCEAN'], draft: 'JU' });
  assert.deepEqual(restoreRelay(date, 0, resumed), resumed);
  const first = restoreRelay(date, 0, { ...saved, round: 0, guesses: [['BEACH'], []], draft: '' });
  assert.ok(ended(first.guesses, first.answer));
  assert.equal(restoreRelay('2027-01-02', 1, resumed).answer, 'WATCH');
});

test('invalid and duplicate guesses cost no turns and the fifth miss ends the day', () => {
  let state = initial;
  for (const draft of ['ABC', 'ZZZZZ']) assert.equal(typeof submit({ ...state, draft }, dictionary), 'string');
  for (const draft of ['STARE', 'SHINE', 'CLOUD', 'ROUTE', 'BREAD']) {
    state = submit({ ...state, draft }, dictionary);
    assert.equal(state.draft, '');
  }
  assert.equal(ended(state.guesses, 'BEACH'), true);
  assert.equal(submit(state, dictionary), state);
  const partial = { ...initial, guesses: ['STARE'], draft: 'STARE' };
  assert.equal(typeof submit(partial, dictionary), 'string');
  assert.deepEqual(initial.guesses, []);
});

test('resume keeps a draft but rejects stale and broken saves', () => {
  const saved = { ...initial, draft: 'BR' };
  assert.deepEqual(restoreRelay(date, 0, saved), saved);
  for (const bad of [null, { ...saved, date: '2026-12-31' }, { ...saved, round: 1 }, { ...saved, guesses: [null, []] }]) {
    assert.deepEqual(restoreRelay(date, 0, bad), initial);
  }
});
