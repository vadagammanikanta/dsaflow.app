import React, { useState } from 'react';

const TRACES = [
  {
    id: 'window',
    title: 'Sliding Window (Size K = 3)',
    subtitle: 'Find max sum subarray of length 3 in [2, 5, 1, 8, 2, 9]',
    kind: 'array',
    arr: [2, 5, 1, 8, 2, 9],
    steps: [
      { l: 0, r: 2, sum: 8, best: 8, note: 'Initial window [2, 5, 1] sums to 8.' },
      {
        l: 1, r: 3, sum: 14, best: 14,
        note: 'Slide right: subtract arr[0]=2, add arr[3]=8 → sum = 8 - 2 + 8 = 14.',
        question: 'When the window slides to indices [1..3], what is the new sum?',
        options: ['11', '14', '16', '9'],
        answer: '14',
      },
      {
        l: 2, r: 4, sum: 11, best: 14,
        note: 'Slide right: subtract arr[1]=5, add arr[4]=2 → sum = 14 - 5 + 2 = 11. Best stays 14.',
        question: 'After sliding to [2..4], what is best?',
        options: ['11', '13', '14', '12'],
        answer: '14',
      },
      {
        l: 3, r: 5, sum: 19, best: 19,
        note: 'Final window [8, 2, 9]: sum = 11 - 1 + 9 = 19 → new max!',
        question: 'Which final value is returned as maxSum?',
        options: ['14', '17', '19', '20'],
        answer: '19',
      },
    ],
  },
  {
    id: 'pointers',
    title: 'Two Pointers (Target = 16)',
    subtitle: 'Find pair summing to 16 in sorted [2, 4, 6, 9, 10, 15]',
    kind: 'array',
    arr: [2, 4, 6, 9, 10, 15],
    steps: [
      { l: 0, r: 5, sum: 17, best: '>', note: 'Start at ends: 2 + 15 = 17 > 16 (too big!).' },
      {
        l: 0, r: 4, sum: 12, best: '<',
        note: 'Since 17 > 16, decrement r to 4. Now 2 + 10 = 12 < 16.',
        question: 'Which pointer moves next after 2 + 15 = 17 > 16?',
        options: ['Move l right (l++)', 'Move r left (r--)', 'Move both', 'Stop & return'],
        answer: 'Move r left (r--)',
      },
      {
        l: 1, r: 4, sum: 14, best: '<',
        note: '12 < 16 so increment l to 1. Now 4 + 10 = 14 < 16.',
        question: 'What is the pair sum at l=1, r=4?',
        options: ['12', '14', '15', '16'],
        answer: '14',
      },
      {
        l: 2, r: 4, sum: 16, best: '==',
        note: '14 < 16 so increment l to 2. Now 6 + 10 = 16 == target → FOUND!',
        question: 'Which indices match target 16?',
        options: ['[1, 5]', '[2, 4]', '[2, 3]', '[3, 4]'],
        answer: '[2, 4]',
      },
    ],
  },
  {
    id: 'recursion',
    title: 'Recursion Call Stack (factorial(4))',
    subtitle: 'Watch stack frames push down to base case, then unwind with return values.',
    kind: 'stack',
    steps: [
      { stack: ['fact(4)'], note: 'Push fact(4): needs 4 * fact(3).' },
      {
        stack: ['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)'],
        note: 'Calls keep pushing until base case fact(1) returns 1.',
        question: 'Which frame hits the base case and returns FIRST?',
        options: ['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)'],
        answer: 'fact(1)',
      },
      {
        stack: ['fact(4)', 'fact(3)', 'fact(2) → 2'],
        note: 'Unwind: fact(2) receives 1, computes 2 * 1 = 2, and pops.',
        question: 'What does fact(2) return to fact(3)?',
        options: ['1', '2', '3', '6'],
        answer: '2',
      },
      {
        stack: ['fact(4) → 24'],
        note: 'fact(3) returns 3 * 2 = 6; fact(4) returns 4 * 6 = 24!',
        question: 'Final return value popped from fact(4)?',
        options: ['12', '18', '24', '120'],
        answer: '24',
      },
    ],
  },
];

export default function PredictStepper() {
  const [traceId, setTraceId] = useState(TRACES[0].id);
  const [stepIdx, setStepIdx] = useState(0);
  const [pendingNext, setPendingNext] = useState(false);
  const [picked, setPicked] = useState('');
  const [hits, setHits] = useState(0);
  const [attempts, setAttempts] = useState(0);

  const trace = TRACES.find((t) => t.id === traceId) || TRACES[0];
  const current = trace.steps[stepIdx];
  const nextStep = trace.steps[stepIdx + 1];

  const switchTrace = (id) => {
    setTraceId(id);
    setStepIdx(0);
    setPendingNext(false);
    setPicked('');
  };

  const handleAdvance = () => {
    if (!nextStep) return;
    if (nextStep.question && !pendingNext) {
      setPendingNext(true);
      setPicked('');
      return;
    }
    setStepIdx((i) => i + 1);
    setPendingNext(false);
    setPicked('');
  };

  const handlePredict = (opt) => {
    if (picked || !nextStep?.question) return;
    setPicked(opt);
    setAttempts((a) => a + 1);
    if (opt === nextStep.answer) setHits((h) => h + 1);
  };

  return (
    <section className="predict-page">
      <div className="speedrun-hero">
        <div className="speedrun-hero-meta">
          <span className="hero-badge">
            <span className="hero-status-dot" />
            Visual Step-Through • Predict Mode
          </span>
          <span className="speedrun-pill is-accent">Predictions: {hits}/{attempts}</span>
        </div>
        <h1>Predict the next step <span className="hero-gradient-animated">before it happens.</span></h1>
        <p>Don&apos;t passively watch animations. Guess the next pointer move, window sum, or recursive return to actually wire the pattern into memory.</p>
      </div>

      <div className="rev-tabs">
        {TRACES.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`rev-tab${traceId === t.id ? ' is-active' : ''}`}
            onClick={() => switchTrace(t.id)}
          >
            {t.title.split(' (')[0]}
          </button>
        ))}
      </div>

      <div className="card predict-stage">
        <div className="predict-head">
          <div>
            <h2>{trace.title}</h2>
            <small>{trace.subtitle}</small>
          </div>
          <span className="speedrun-pill">Frame {stepIdx + 1} / {trace.steps.length}</span>
        </div>

        {trace.kind === 'array' ? (
          <div className="predict-array-row">
            {trace.arr.map((val, idx) => {
              const inWin = idx >= current.l && idx <= current.r;
              const isL = idx === current.l;
              const isR = idx === current.r;
              return (
                <div key={idx} className={`predict-cell${inWin ? ' is-active' : ''}${isL || isR ? ' is-ptr' : ''}`}>
                  <span className="predict-idx">[{idx}]</span>
                  <strong>{val}</strong>
                  <span className="predict-ptr">
                    {isL && isR ? 'L/R' : isL ? 'L' : isR ? 'R' : ''}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="predict-stack">
            {current.stack.slice().reverse().map((frame, i) => (
              <div key={frame} className={`predict-frame${i === 0 ? ' is-top' : ''}`}>
                <code>{frame}</code>
                {i === 0 && <span>TOP OF STACK</span>}
              </div>
            ))}
          </div>
        )}

        <div className="predict-note">
          <strong>Current state:</strong> {current.note}
          {current.sum !== undefined && (
            <span className="speedrun-pill is-accent" style={{ marginLeft: '10px' }}>sum = {current.sum}</span>
          )}
        </div>

        {pendingNext && nextStep?.question && (
          <div className="predict-quiz">
            <span className="proof-eyebrow">PREDICT THE NEXT STEP</span>
            <h3>{nextStep.question}</h3>
            <div className="speedrun-options">
              {nextStep.options.map((opt) => {
                let cls = 'speedrun-option';
                if (picked) {
                  if (opt === nextStep.answer) cls += ' is-correct';
                  else if (opt === picked) cls += ' is-wrong';
                  else cls += ' is-dim';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    className={cls}
                    disabled={Boolean(picked)}
                    onClick={() => handlePredict(opt)}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {picked && (
              <button type="button" className="btn btn-primary" onClick={handleAdvance}>
                Reveal Frame {stepIdx + 2} →
              </button>
            )}
          </div>
        )}

        <div className="predict-controls">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={stepIdx === 0}
            onClick={() => { setStepIdx((i) => Math.max(0, i - 1)); setPendingNext(false); setPicked(''); }}
          >
            ← Prev
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => { setStepIdx(0); setPendingNext(false); setPicked(''); }}
          >
            Restart ↻
          </button>
          {nextStep && !pendingNext && (
            <button type="button" className="btn btn-primary" onClick={handleAdvance}>
              {nextStep.question ? 'Predict Next Step →' : 'Next Frame →'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
