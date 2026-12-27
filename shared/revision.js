// Pure spaced-revision & mistake-journal helpers (SM-2-lite: 1d -> 3d -> 7d -> 14d -> 30d).
import { todayStr } from './dates.js';

export const REVISION_INTERVALS = Object.freeze([1, 3, 7, 14, 30]);

export const MISTAKE_TAGS = Object.freeze([
  'Wrong Pattern',
  'Edge Case',
  'Off-by-One',
  'TLE / Slow',
  'Syntax',
  'Forgot Base Case',
  'Space Limit',
]);

export function addDaysToDateKey(dateKey, days) {
  const base = /^\d{4}-\d{2}-\d{2}$/.test(String(dateKey || ''))
    ? new Date(`${dateKey}T12:00:00`)
    : new Date();
  base.setDate(base.getDate() + (Number(days) || 0));
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, '0');
  const d = String(base.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysSinceDateKey(dateKey, now = new Date()) {
  if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(String(dateKey))) return 0;
  const then = new Date(`${dateKey}T00:00:00`);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((today.getTime() - then.getTime()) / 86400000));
}

export function createRevisionItem({ id, title, type = 'problem', pattern = '', nowKey = todayStr() }) {
  return {
    id,
    title,
    type, // 'problem' | 'lesson'
    pattern,
    intervalIndex: 0,
    nextDueDate: addDaysToDateKey(nowKey, REVISION_INTERVALS[0]),
    reviewCount: 0,
    lastReviewedAt: null,
  };
}

export function scheduleNextRevision(item, rating, nowKey = todayStr()) {
  const currentIdx = Math.max(0, Math.min(REVISION_INTERVALS.length - 1, Number(item?.intervalIndex) || 0));
  let nextIdx = currentIdx;
  if (rating === 'forgot') {
    nextIdx = 0;
  } else if (rating === 'good') {
    nextIdx = Math.min(REVISION_INTERVALS.length - 1, currentIdx + 1);
  }
  const intervalDays = REVISION_INTERVALS[nextIdx];
  return {
    ...item,
    intervalIndex: nextIdx,
    nextDueDate: addDaysToDateKey(nowKey, intervalDays),
    reviewCount: (Number(item?.reviewCount) || 0) + 1,
    lastReviewedAt: nowKey,
  };
}

export function getDueRevisions(queue = [], nowKey = todayStr()) {
  if (!Array.isArray(queue)) return [];
  return queue
    .filter((item) => item && item.nextDueDate && item.nextDueDate <= nowKey)
    .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));
}

export function isRevisionDueForId(queue = [], id, nowKey = todayStr()) {
  if (!Array.isArray(queue) || !id) return false;
  return queue.some((item) => item && item.id === id && item.nextDueDate <= nowKey);
}
