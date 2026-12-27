import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  REVISION_INTERVALS,
  addDaysToDateKey,
  daysSinceDateKey,
  createRevisionItem,
  scheduleNextRevision,
  getDueRevisions,
  isRevisionDueForId,
} from '../../shared/revision.js';

describe('Phase 2 — Spaced revision engine', () => {
  it('advances intervals on good, holds on hard, and resets to 1d on forgot', () => {
    const start = createRevisionItem({ id: 'two-sum', title: 'Two Sum', pattern: 'HashMap', nowKey: '2026-12-01' });
    assert.equal(start.nextDueDate, '2026-12-02');
    assert.equal(start.intervalIndex, 0);

    const step1 = scheduleNextRevision(start, 'good', '2026-12-02');
    assert.equal(step1.intervalIndex, 1);
    assert.equal(step1.nextDueDate, addDaysToDateKey('2026-12-02', REVISION_INTERVALS[1]));

    const held = scheduleNextRevision(step1, 'hard', '2026-12-05');
    assert.equal(held.intervalIndex, 1);
    assert.equal(held.nextDueDate, '2026-12-08');

    const reset = scheduleNextRevision(held, 'forgot', '2026-12-08');
    assert.equal(reset.intervalIndex, 0);
    assert.equal(reset.nextDueDate, '2026-12-09');
  });

  it('returns only due revisions sorted oldest-first', () => {
    const queue = [
      { id: 'future', title: 'Future', nextDueDate: '2026-12-30' },
      { id: 'today', title: 'Today', nextDueDate: '2026-12-27' },
      { id: 'overdue', title: 'Overdue', nextDueDate: '2026-12-20' },
    ];
    const due = getDueRevisions(queue, '2026-12-27');
    assert.deepEqual(due.map((i) => i.id), ['overdue', 'today']);
    assert.equal(isRevisionDueForId(queue, 'overdue', '2026-12-27'), true);
    assert.equal(isRevisionDueForId(queue, 'future', '2026-12-27'), false);
  });

  it('computes calendar days since last active date for Comeback Mode', () => {
    const now = new Date('2026-12-27T14:00:00');
    assert.equal(daysSinceDateKey('2026-12-27', now), 0);
    assert.equal(daysSinceDateKey('2026-12-26', now), 1);
    assert.equal(daysSinceDateKey('2026-12-22', now), 5);
  });
});
