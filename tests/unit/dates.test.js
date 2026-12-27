import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatLocalDateKey,
  todayStr,
  yesterdayStr,
  getIsoWeekKey,
  computeStreak,
  msUntilNextLocalMidnight,
  daysUntilDateKey,
} from '../../shared/dates.js';

describe('shared/dates', () => {
  it('computes consistent local today and yesterday keys across early-morning IST-like times', () => {
    // 2026-12-27 02:00 local time (would shift to Dec 26 in UTC when east of Greenwich)
    const now = new Date(2026, 11, 27, 2, 0, 0);
    assert.equal(formatLocalDateKey(now), '2026-12-27');
    assert.equal(todayStr(now), '2026-12-27');
    assert.equal(yesterdayStr(now), '2026-12-26');
  });

  it('computes ISO-8601 week key correctly (2026-12-27 -> 2026-W52, NOT 2026-W04)', () => {
    const dec27 = new Date(2026, 11, 27, 12, 0, 0);
    assert.equal(getIsoWeekKey(dec27), '2026-W52');

    // Monday 2026-12-28 starts ISO week 2026-W53
    const dec28 = new Date(2026, 11, 28, 12, 0, 0);
    assert.equal(getIsoWeekKey(dec28), '2026-W53');

    // Thursday 2027-01-07 is 2027-W01
    const jan7 = new Date(2027, 0, 7, 12, 0, 0);
    assert.equal(getIsoWeekKey(jan7), '2027-W01');
  });

  it('computes streaks accurately without off-by-one drift', () => {
    const now = new Date(2026, 11, 27, 2, 0, 0);
    assert.equal(computeStreak('2026-12-27', 5, now), 5);
    assert.equal(computeStreak('2026-12-26', 5, now), 6);
    assert.equal(computeStreak('2026-12-25', 5, now), 1);
    assert.equal(computeStreak(null, 0, now), 1);
  });

  it('calculates remaining milliseconds until next local midnight', () => {
    const late = new Date(2026, 11, 27, 23, 59, 30, 0);
    assert.equal(msUntilNextLocalMidnight(late), 30_000);
  });

  it('calculates calendar days until an interview date', () => {
    const now = new Date(2026, 11, 27, 23, 0, 0);
    assert.equal(daysUntilDateKey('2026-12-30', now), 3);
    assert.equal(daysUntilDateKey('2026-12-27', now), 0);
    assert.equal(daysUntilDateKey('2026-12-20', now), 0);
    assert.equal(daysUntilDateKey(null, now), null);
  });
});
