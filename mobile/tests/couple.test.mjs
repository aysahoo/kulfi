import assert from 'node:assert/strict';
import test from 'node:test';
import { daysTogether, playerNames } from '../src/lib/couple.ts';

test('anniversary counts elapsed calendar days across leap days and daylight saving', () => {
  assert.equal(daysTogether('2024-02-28', '2024-03-11'), 12);
  assert.equal(daysTogether('2027-01-02', '2027-01-02'), 0);
  assert.equal(daysTogether('2026-12-31', '2027-01-01'), 1);
});

test('blank, invalid and future anniversaries have no count', () => {
  for (const date of ['', '2027-02-29', '2026-13-03', '2027-04-01', '12/05/2026']) {
    assert.equal(daysTogether(date, '2027-03-01'), null);
  }
});

test('game labels use the profile order and fall back independently', () => {
  assert.deepEqual(playerNames({ first: ' Ayush ', second: 'Priya' }), { 1: 'Ayush', 2: 'Priya' });
  assert.deepEqual(playerNames({ first: '', second: '  ' }), { 1: 'Player 1', 2: 'Player 2' });
  assert.deepEqual(playerNames({ first: 'Sam', second: '' }), { 1: 'Sam', 2: 'Player 2' });
});
