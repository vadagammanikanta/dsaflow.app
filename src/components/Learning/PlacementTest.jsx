import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PLACEMENT_QUESTIONS, evaluatePlacement } from '../../../shared/mission.js';
import { curriculum } from '../../../modules/learning/content_a2z';
import { useApp } from '../../context/AppContext';

export default function PlacementTest() {
  const navigate = useNavigate();
  const { appState, savePlacementResult, updateAppState } = useApp();
  const [step, setStep] = useState(0); // 0..total-1
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [finished]);

  const total = PLACEMENT_QUESTIONS.length;
  const current = PLACEMENT_QUESTIONS[step];
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const result = evaluatePlacement(answers);
  const recommendedLesson = curriculum.find((l) => l.id === result.startLessonId);

  const handleSelect = (idx) => {
    setAnswers((prev) => ({ ...prev, [current.id]: idx }));
  };

  const handleSkip = () => {
    updateAppState({ placementDismissed: true });
    navigate('/');
  };

  const handleApply = () => {
    savePlacementResult(result);
    navigate('/learn');
  };

  return (
    <section className="placement-page">
      <div className="placement-head">
        <div>
          <span className="proof-eyebrow">OPTIONAL • 10-MINUTE DIAGNOSTIC</span>
          <h1>Find your exact starting point.</h1>
          <p>Skip what you already know. This never deletes or locks your existing progress — it just recommends where to begin.</p>
        </div>
        <div className="placement-head-actions">
          <span className="speedrun-pill">{mm}:{ss}</span>
          <button type="button" className="btn btn-secondary" onClick={handleSkip}>
            Skip for now
          </button>
        </div>
      </div>

      {!finished ? (
        <div className="card placement-card">
          <div className="placement-progress">
            <span>Question {step + 1} of {total}</span>
            <span>Phase {current.phase} check</span>
          </div>
          <div className="speedrun-progress-track">
            <div className="speedrun-progress-fill" style={{ width: `${((step + 1) / total) * 100}%` }} />
          </div>

          <h2 className="placement-question">{current.prompt}</h2>

          <div className="placement-options">
            {current.options.map((opt, idx) => {
              const selected = answers[current.id] === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  className={`speedrun-option${selected ? ' is-picked' : ''}`}
                  onClick={() => handleSelect(idx)}
                >
                  <span className="placement-opt-key">{String.fromCharCode(65 + idx)}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="placement-nav">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              ← Back
            </button>
            {step < total - 1 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStep((s) => Math.min(total - 1, s + 1))}
              >
                {answers[current.id] !== undefined ? 'Next →' : 'Skip question →'}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setFinished(true)}
              >
                See My Starting Point →
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="card placement-card placement-result">
          <span className="proof-eyebrow">DIAGNOSTIC COMPLETE</span>
          <h2>{result.level}</h2>
          <p className="placement-score-line">
            Score: <strong>{result.score} / {result.total}</strong> • Suggested pace: <strong>{result.recommendedMinutes} min/day</strong>
          </p>
          <p className="placement-summary">{result.summary}</p>
          {recommendedLesson && (
            <div className="placement-reco-box">
              <span>Recommended Starting Module</span>
              <strong>{recommendedLesson.icon} {recommendedLesson.title}</strong>
              <small>{recommendedLesson.category} • {recommendedLesson.difficulty}</small>
            </div>
          )}
          <div className="placement-nav">
            <button type="button" className="btn btn-primary" onClick={handleApply}>
              Start at Recommended Module →
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                savePlacementResult({ ...result, startLessonId: appState.activeLessonId });
                navigate('/');
              }}
            >
              Keep Current Position
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
