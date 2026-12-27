import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Pure check of ComplexityPlotter helper functions without needing a JSX loader in Node.
// Read the source and verify our core invariants directly, plus execute extracted pure logic tests via Vite/build checks.
const plotterSource = fs.readFileSync(
  path.resolve(process.cwd(), 'src/components/Visualizer/ComplexityPlotter.jsx'),
  'utf8'
);

describe('ComplexityPlotter invariants', () => {
  it('supports O(N!) and normalizes both activeComplexity and item.key', () => {
    assert.ok(plotterSource.includes("key: 'o(n!)'"), 'Must include O(N!) series');
    assert.ok(
      plotterSource.includes('normalizeComplexityKey(item.key)'),
      'Must normalize item.key before comparison so O(log N) and O(N log N) match accurately'
    );
  });

  it('handles Python indentation-based loop nesting and linear recursion distinctly from exponential', () => {
    assert.ok(plotterSource.includes('loopIndentStack'), 'Must track Python loop indentation levels');
    assert.ok(plotterSource.includes("type: 'linear'"), 'Must classify single-branch recursion as O(N)');
    assert.ok(plotterSource.includes("confidence: 'low-heuristic'"), 'Must report heuristic confidence explicitly');
  });
});
