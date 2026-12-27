import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { curriculum, roadmapPhases } from '../../modules/learning/content_a2z.js';
import {
  getNodeHeight,
  getBalanceFactor,
  layoutList,
  layoutHeapArray,
} from '../../src/components/Visualizer/memory3d/layoutHelpers.js';

describe('curriculum integrity (split phase modules)', () => {
  it('preserves 42 unique curriculum entries across 7 roadmap phases', () => {
    assert.equal(curriculum.length, 42);
    assert.equal(roadmapPhases.length, 7);

    const ids = curriculum.map((entry) => entry.id);
    const uniqueIds = new Set(ids);
    assert.equal(uniqueIds.size, 42, 'Curriculum IDs must be unique');
  });

  it('has valid quiz questions and answer indexes across all phase quizzes', () => {
    const quizzes = curriculum.filter((entry) => entry.type === 'quiz');
    assert.ok(quizzes.length >= 7);

    let totalQuestions = 0;
    for (const quiz of quizzes) {
      assert.ok(Array.isArray(quiz.questions) && quiz.questions.length > 0);
      for (const q of quiz.questions) {
        totalQuestions++;
        assert.ok(typeof q.question === 'string' && q.question.length > 0);
        assert.ok(Array.isArray(q.options) && q.options.length >= 2);
        assert.ok(
          Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length,
          `Invalid answer index in ${quiz.id}`
        );
      }
    }
    assert.equal(totalQuestions, 35);
  });
});

describe('MemoryVisualizer3D pure layoutHelpers', () => {
  it('computes AVL node heights and balance factors accurately', () => {
    const leftHeavy = {
      val: 30,
      left: { val: 20, left: { val: 10, left: null, right: null }, right: null },
      right: null,
    };
    assert.equal(getNodeHeight(leftHeavy), 3);
    assert.equal(getBalanceFactor(leftHeavy), 2);
    assert.equal(getBalanceFactor(null), 0);
  });

  it('lays out list and heap arrays with coordinates', () => {
    const list = layoutList([{ addr: '0x1', val: 10 }, { addr: '0x2', val: 20 }]);
    assert.equal(list.length, 2);
    assert.ok(list[1].x > list[0].x);

    const heap = layoutHeapArray([10, 20, 30]);
    assert.equal(heap.length, 3);
    assert.equal(heap[0].left, heap[1].addr);
    assert.equal(heap[0].right, heap[2].addr);
  });
});
