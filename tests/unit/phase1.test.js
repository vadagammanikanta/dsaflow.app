import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PROBLEM_HINTS, STUCK_CATEGORIES, findHintsForProblem } from '../../shared/hints.js';
import { PLACEMENT_QUESTIONS, buildDailyMission, evaluatePlacement } from '../../shared/mission.js';
import { curriculum } from '../../modules/learning/content_a2z.js';

describe('Phase 1 — Hand-written 4-step hints library', () => {
  it('provides at least 30 unique problems with all 4 progressive steps and 4 blocker categories', () => {
    assert.ok(PROBLEM_HINTS.length >= 30, `Expected >= 30 hinted problems, got ${PROBLEM_HINTS.length}`);
    const ids = new Set(PROBLEM_HINTS.map((h) => h.id));
    assert.equal(ids.size, PROBLEM_HINTS.length, 'Hint problem IDs must be unique');
    assert.equal(STUCK_CATEGORIES.length, 4);

    for (const h of PROBLEM_HINTS) {
      assert.ok(h.title && h.difficulty && h.pattern && h.link.startsWith('https://'), `Missing metadata on ${h.id}`);
      for (const step of ['nudge', 'pattern', 'pseudocode', 'solution']) {
        assert.ok(typeof h.steps[step] === 'string' && h.steps[step].trim().length > 10, `Missing ${step} on ${h.id}`);
      }
      for (const cat of ['question', 'approach', 'code', 'bug']) {
        assert.ok(typeof h.categories[cat] === 'string' && h.categories[cat].trim().length > 10, `Missing ${cat} tip on ${h.id}`);
      }
    }
  });

  it('finds hints by id or title case-insensitively', () => {
    assert.equal(findHintsForProblem('two-sum')?.id, 'two-sum');
    assert.equal(findHintsForProblem('Valid Parentheses')?.id, 'valid-parentheses');
    assert.equal(findHintsForProblem('nonexistent-xyz-123'), null);
  });
});

describe('Phase 1 — Daily Mission & Placement Diagnostic', () => {
  it('builds a deterministic daily mission with 1 concept, 3 unique problems, and 1 revision', () => {
    const fixedDate = new Date('2026-12-27T10:00:00');
    const m1 = buildDailyMission({ completedLessons: ['language-syntax'], curriculum, now: fixedDate, problemCount: 3 });
    const m2 = buildDailyMission({ completedLessons: ['language-syntax'], curriculum, now: fixedDate, problemCount: 3 });

    assert.ok(m1.concept && m1.concept.id !== 'language-syntax');
    assert.equal(m1.problems.length, 3);
    assert.equal(new Set(m1.problems.map((p) => p.id)).size, 3);
    assert.equal(m1.revision?.type, 'lesson');
    assert.equal(m1.revision?.id, 'language-syntax');
    assert.deepEqual(m1.problems.map((p) => p.id), m2.problems.map((p) => p.id));
  });

  it('falls back to a problem revision when no lessons are completed yet', () => {
    const m = buildDailyMission({ completedLessons: [], curriculum, now: new Date('2026-12-27T10:00:00') });
    assert.equal(m.revision?.type, 'problem');
    assert.ok(m.revision?.id);
  });

  it('maps placement test scores to sensible starting modules and paces', () => {
    const allWrong = {};
    const allRight = {};
    PLACEMENT_QUESTIONS.forEach((q) => {
      allWrong[q.id] = (q.answerIdx + 1) % q.options.length;
      allRight[q.id] = q.answerIdx;
    });

    const low = evaluatePlacement(allWrong);
    assert.equal(low.score, 0);
    assert.equal(low.startLessonId, 'language-syntax');

    const high = evaluatePlacement(allRight);
    assert.equal(high.score, PLACEMENT_QUESTIONS.length);
    assert.equal(high.startLessonId, 'dynamic-programming');
    assert.ok(high.recommendedMinutes >= low.recommendedMinutes);
  });
});
