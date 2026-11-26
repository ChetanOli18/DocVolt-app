import test from 'node:test';
import assert from 'node:assert/strict';
import { getAutoLockDelay, shouldAutoLock } from '../src/features/auth/autoLock.ts';

test('auto-lock delays use the configured timeout', () => {
  assert.equal(getAutoLockDelay('immediate'), 0);
  assert.equal(getAutoLockDelay('30s'), 30_000);
  assert.equal(getAutoLockDelay('1m'), 60_000);
  assert.equal(getAutoLockDelay('5m'), 300_000);
});

test('resume locks only after the configured delay has elapsed', () => {
  assert.equal(shouldAutoLock('30s', 1_000, 30_999), false);
  assert.equal(shouldAutoLock('30s', 1_000, 31_000), true);
  assert.equal(shouldAutoLock('immediate', 1_000, 1_000), true);
});
