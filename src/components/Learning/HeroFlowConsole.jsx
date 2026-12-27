import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const DEMO_ARRAY = [2, 7, 4, 9, 6, 11, 5, 3];
const SORTED_ARRAY = [4, 9, 14, 21, 28, 35, 42, 56];
const TWO_SUM_TARGET = 35;

const MODES = [
  { id: 'window', label: 'Window', complexity: 'O(N)', tagline: 'Your DSA, finally in flow.' },
  { id: 'binary', label: 'Binary', complexity: 'O(log N)', tagline: 'Cut the search space in half.' },
  { id: 'pointers', label: '2-Ptr', complexity: 'O(N)', tagline: 'Converge from both ends.' },
];

export default function HeroFlowConsole({ completedCount, totalModules, dayStreak, problemsSolved }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('window');
  const [left, setLeft] = useState(2);
  const [right, setRight] = useState(5);
  const [target, setTarget] = useState(28);

  const safeLeft = Math.min(left, right);
  const safeRight = Math.max(left, right);

  const activeMode = MODES.find((m) => m.id === mode) || MODES[0];

  const state = useMemo(() => {
    if (mode === 'window') {
      const slice = DEMO_ARRAY.slice(safeLeft, safeRight + 1);
      const sum = slice.reduce((a, b) => a + b, 0);
      return {
        values: DEMO_ARRAY,
        maxVal: Math.max(...DEMO_ARRAY),
        readout: `sum[${safeLeft}..${safeRight}] = ${sum}`,
        codeLine: `windowSum += arr[${safeRight}] - arr[${Math.max(0, safeLeft - 1)}];`,
        mid: null,
        hit: false,
      };
    }
    if (mode === 'binary') {
      const mid = Math.floor((safeLeft + safeRight) / 2);
      const val = SORTED_ARRAY[mid];
      const hit = val === target;
      return {
        values: SORTED_ARRAY,
        maxVal: Math.max(...SORTED_ARRAY),
        readout: hit ? `FOUND target ${target} @ idx ${mid}` : `mid=${mid} (${val}) vs ${target}`,
        codeLine: hit
          ? `return mid; // ${val} == ${target}`
          : val < target
            ? `lo = mid + 1; // go right →`
            : `hi = mid - 1; // ← go left`,
        mid,
        hit,
      };
    }
    const pairSum = SORTED_ARRAY[safeLeft] + SORTED_ARRAY[safeRight];
    const hit = pairSum === TWO_SUM_TARGET;
    return {
      values: SORTED_ARRAY,
      maxVal: Math.max(...SORTED_ARRAY),
      readout: `${SORTED_ARRAY[safeLeft]} + ${SORTED_ARRAY[safeRight]} = ${pairSum} (target ${TWO_SUM_TARGET})`,
      codeLine: hit
        ? `return [${safeLeft}, ${safeRight}]; // exact match!`
        : pairSum < TWO_SUM_TARGET
          ? `left++; // need larger sum`
          : `right--; // need smaller sum`,
      mid: null,
      hit,
    };
  }, [mode, safeLeft, safeRight, target]);

  const handleBarClick = (idx) => {
    const distL = Math.abs(idx - safeLeft);
    const distR = Math.abs(idx - safeRight);
    if (mode === 'binary' && idx >= safeLeft && idx <= safeRight) {
      setTarget(SORTED_ARRAY[idx]);
      return;
    }
    if (distL <= distR) {
      setLeft(Math.min(idx, safeRight));
    } else {
      setRight(Math.max(idx, safeLeft));
    }
  };

  const handleStep = () => {
    if (mode === 'window') {
      if (safeRight < DEMO_ARRAY.length - 1) {
        setLeft((l) => l + 1);
        setRight((r) => r + 1);
      } else {
        setLeft(0);
        setRight(3);
      }
      return;
    }
    if (mode === 'binary') {
      const mid = Math.floor((safeLeft + safeRight) / 2);
      if (SORTED_ARRAY[mid] === target || safeLeft >= safeRight) {
        setLeft(0);
        setRight(SORTED_ARRAY.length - 1);
      } else if (SORTED_ARRAY[mid] < target) {
        setLeft(mid + 1);
      } else {
        setRight(mid - 1);
      }
      return;
    }
    const pairSum = SORTED_ARRAY[safeLeft] + SORTED_ARRAY[safeRight];
    if (pairSum === TWO_SUM_TARGET || safeLeft >= safeRight) {
      setLeft(0);
      setRight(SORTED_ARRAY.length - 1);
    } else if (pairSum < TWO_SUM_TARGET) {
      setLeft(safeLeft + 1);
    } else {
      setRight(safeRight - 1);
    }
  };

  const switchMode = (nextId) => {
    setMode(nextId);
    if (nextId === 'window') {
      setLeft(2);
      setRight(5);
    } else if (nextId === 'binary') {
      setLeft(0);
      setRight(SORTED_ARRAY.length - 1);
      setTarget(28);
    } else {
      setLeft(0);
      setRight(SORTED_ARRAY.length - 1);
    }
  };

  const streakTier = dayStreak >= 30 ? 'LEGEND' : dayStreak >= 14 ? 'BLAZING' : dayStreak >= 7 ? 'HOT' : '';

  return (
    <div className="hero-console" aria-label="Interactive DSA flow preview">
      <div className="hero-console-top">
        <div className="hero-console-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="hero-console-tabs" role="tablist" aria-label="Algorithm preview mode">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              className={`hero-console-tab${mode === m.id ? ' is-active' : ''}`}
              onClick={() => switchMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <span className="hero-console-live">{activeMode.complexity}</span>
      </div>

      <div className="hero-console-body">
        <div className="hero-viz-header">
          <span className="hero-viz-readout">{state.readout}</span>
          <button type="button" className="hero-viz-step-btn" onClick={handleStep} title="Step algorithm">
            Step →
          </button>
        </div>

        <div className="hero-viz-bars">
          {state.values.map((val, idx) => {
            const pct = Math.max(22, Math.round((val / state.maxVal) * 100));
            const inRange = idx >= safeLeft && idx <= safeRight;
            const isMid = mode === 'binary' && idx === state.mid;
            const isEndpoint = mode === 'pointers' && (idx === safeLeft || idx === safeRight);
            const activeBar = mode === 'pointers' ? isEndpoint : inRange;
            const ptrLabel = isMid ? 'M' : idx === safeLeft && idx === safeRight ? 'L/R' : idx === safeLeft ? 'L' : idx === safeRight ? 'R' : '';

            return (
              <button
                key={`${mode}-${idx}`}
                type="button"
                className={`hero-viz-col${activeBar ? ' is-active' : ''}${isMid ? ' is-mid' : ''}${state.hit && (isMid || isEndpoint) ? ' is-hit' : ''}`}
                style={{ '--bar-h': `${pct}%`, '--bar-d': `${idx * 0.06}s` }}
                onClick={() => handleBarClick(idx)}
                title={`Index ${idx}: value ${val} (click to move pointer)`}
              >
                <span className="hero-viz-val">{val}</span>
                <span className="hero-viz-bar" />
                <span className="hero-viz-ptr">{ptrLabel}</span>
              </button>
            );
          })}
        </div>

        <div className={`hero-viz-code${state.hit ? ' is-hit' : ''}`}>
          <code>{state.codeLine}</code>
        </div>

        <div className="hero-console-metrics">
          <div className="hero-console-metric">
            <strong>{completedCount}<span className="hero-metric-dim">/{totalModules}</span></strong>
            <span>Modules</span>
          </div>
          <div className={`hero-console-metric${streakTier ? ' is-streak-hot' : ''}`}>
            <strong>
              {dayStreak}
              <span className="hero-metric-dim">d</span>
              {streakTier && <em className="hero-streak-tag">{streakTier}</em>}
            </strong>
            <span>Streak</span>
          </div>
          <div className="hero-console-metric">
            <strong>{problemsSolved}</strong>
            <span>Solved</span>
          </div>
        </div>

        <button
          type="button"
          className="hero-console-footer"
          onClick={() => navigate('/visualizer')}
        >
          <span className="hero-console-cta-copy">
            <span className="hero-console-kicker">{activeMode.tagline.toUpperCase()}</span>
            <span className="hero-console-cta-title">Launch 3D Memory &amp; Pointer Visualizer</span>
          </span>
          <span className="hero-console-launch" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" /></svg>
          </span>
        </button>
      </div>
    </div>
  );
}
