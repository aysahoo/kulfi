import assert from 'node:assert/strict';
import test from 'node:test';
import { dictionary } from '../src/lib/relay/dictionary.ts';
import { pairs, score, restoreRelay, submit, ended } from '../src/lib/relay/engine.ts';

const date = '2027-01-01';
const answers = ['BEACH', 'WAVES'];
const initial = restoreRelay(date, answers);

test('exact slots take precedence and repeated letters exhaust the available copies', () => {
  assert.deepEqual(score('ALLEY', 'APPLE'), ['exact', 'near', 'miss', 'near', 'miss']);
  assert.deepEqual(score('SHEEP', 'SWEET'), ['exact', 'miss', 'exact', 'exact', 'miss']);
  assert.deepEqual(score('EERIE', 'BEACH'), ['miss', 'exact', 'miss', 'miss', 'miss']);
});

test('both legs of every daily pair can be solved and restored', () => {
  for (const [, a, b] of pairs) {
    assert.notEqual(a, b);
    const first = submit({ ...initial, draft: a }, a, dictionary);
    assert.equal(ended(first.guesses[0], a), true);
    const second = submit({ ...first, round: 1, draft: b }, b, dictionary);
    assert.deepEqual(second.guesses, [[a], [b]]);
    assert.deepEqual(restoreRelay(date, [a, b], JSON.parse(JSON.stringify(second))), second);
  }
});

test('invalid and duplicate guesses cost no turns and the fifth miss ends the round', () => {
  let state = initial;
  for (const draft of ['ABC', 'ZZZZZ']) assert.equal(typeof submit({ ...state, draft }, 'BEACH', dictionary), 'string');
  for (const draft of ['STARE', 'SHINE', 'CLOUD', 'ROUTE', 'BREAD']) {
    state = submit({ ...state, draft }, 'BEACH', dictionary);
    assert.equal(state.draft, '');
  }
  assert.equal(ended(state.guesses[0], 'BEACH'), true);
  assert.equal(submit(state, 'BEACH', dictionary), state);
  const partial = { ...initial, guesses: [['STARE'], []], draft: 'STARE' };
  assert.equal(typeof submit(partial, 'BEACH', dictionary), 'string');
  assert.deepEqual(initial.guesses, [[], []]);
});

test('resume keeps a draft but rejects stale and broken saves', () => {
  const saved = { ...initial, draft: 'BR' };
  assert.deepEqual(restoreRelay(date, answers, saved), saved);
  for (const bad of [null, { ...saved, date: '2026-12-31' }, { ...saved, round: 1 }, { ...saved, guesses: [null, []] }]) {
    assert.deepEqual(restoreRelay(date, answers, bad), initial);
  }
});
