import assert from 'node:assert/strict';
import test from 'node:test';
import { dropMotion, nextRelease } from '../src/lib/four-motion.ts';
import { rows } from '../src/lib/four.ts';

test('gravity gives longer drops more speed and a higher rebound', () => {
  const short = dropMotion(1);
  const long = dropMotion(rows);
  assert.ok(Math.abs(long.fallMs / short.fallMs - Math.sqrt(rows)) < 1e-6);
  assert.ok(long.reboundRows > short.reboundRows && long.reboundRows < 0.25);
  assert.ok(long.fallMs + 2 * long.riseMs < 450);
});

test('successive pieces in one column land after the previous bounce', () => {
  let start = 0;
  for (let distance = rows; distance > 1; distance--) {
    const { fallMs, riseMs } = dropMotion(distance);
    const next = nextRelease(start, distance);
    assert.ok(next - start >= dropMotion(1).fallMs - 1e-6);
    assert.ok(next + dropMotion(distance - 1).fallMs >= start + fallMs + 2 * riseMs - 1e-6);
    start = next;
  }
});
