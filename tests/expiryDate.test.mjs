import test from 'node:test';
import assert from 'node:assert/strict';
import { getDaysUntilExpiry, getExpiryGroup, getExpiryLabel, formatDateOnly } from '../src/features/documents/expiryDate.ts';

const today = new Date(2026, 10, 15, 23, 30);
const dateIn = (days) => {
  const date = new Date(2026, 10, 15, 12);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

test('expiry boundaries use calendar days, not elapsed milliseconds', () => {
  for (const days of [0, 3, 15, 30, 31, -1]) {
    assert.equal(getDaysUntilExpiry(dateIn(days), today), days);
  }
  assert.equal(getDaysUntilExpiry('', today), null);
});

test('the seven requested documents are grouped correctly', () => {
  assert.equal(getExpiryGroup(dateIn(0), today), 'soon');
  assert.equal(getExpiryGroup(dateIn(3), today), 'soon');
  assert.equal(getExpiryGroup(dateIn(15), today), 'soon');
  assert.equal(getExpiryGroup(dateIn(30), today), 'soon');
  assert.equal(getExpiryGroup(dateIn(31), today), 'later');
  assert.equal(getExpiryGroup(dateIn(-1), today), 'expired');
  assert.equal(getExpiryGroup(undefined, today), null);
});

test('expiry labels distinguish today, future, and expired dates', () => {
  assert.equal(getExpiryLabel(0), 'Expires today');
  assert.equal(getExpiryLabel(3), 'Expires in 3 days');
  assert.equal(getExpiryLabel(-1), 'Expired 1 day ago');
});

test('date-only display formats without parsing the string as UTC', () => {
  assert.equal(formatDateOnly('2026-11-15', 'en-US'), 'Nov 15, 2026');
  assert.equal(formatDateOnly('2026-02-31', 'en-US'), '2026-02-31');
});
