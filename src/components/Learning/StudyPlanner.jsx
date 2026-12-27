import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { curriculum } from '../../../modules/learning/content_a2z';
import { computeSprintSchedule } from '../../../shared/readiness.js';
import { daysUntilDateKey } from '../../../shared/dates.js';

const COMPANY_TRACKS = Object.freeze({
  Amazon: ['Sliding Window', 'BFS / DFS', 'Heaps (Top K)', 'Dynamic Programming'],
  Google: ['Graphs', 'Topological Sort', 'Binary Search on Answer', 'Intervals'],
  Microsoft: ['Linked Lists', 'Trees & BST', 'Strings', 'Two Pointers'],
  Flipkart: ['DP', 'Greedy', 'Graphs', 'Stack / Monotonic'],
  Adobe: ['Arrays', 'Backtracking', 'Trees', 'Bit Manipulation'],
  Meta: ['HashMap', 'Prefix Sum', 'Two Pointers', 'Trees'],
});

export default function StudyPlanner() {
  const { appState, updateAppState, setInterviewDate } = useApp();
  const [pickedDate, setPickedDate] = useState(appState.interviewDate || '');
  const [saved, setSaved] = useState(Boolean(appState.interviewDate));

  const dailyMinutes = Number(appState.dailyMinutes) || 60;
  const selectedCompanies = useMemo(() => appState.targetCompanies || [], [appState.targetCompanies]);

  const daysLeft = useMemo(
    () => (appState.interviewDate ? Math.max(0, daysUntilDateKey(appState.interviewDate) ?? 0) : null),
    [appState.interviewDate]
  );

  const completedSet = useMemo(() => new Set(appState.completedLessons || []), [appState.completedLessons]);
  const remaining = useMemo(() => curriculum.filter((l) => !completedSet.has(l.id)), [completedSet]);

  const sprint = useMemo(() => {
    if (!appState.interviewDate || !daysLeft) return null;
    return computeSprintSchedule({
      remainingModules: remaining,
      daysLeft,
      dailyMinutes,
      minutesPerModule: 30,
    });
  }, [appState.interviewDate, daysLeft, remaining, dailyMinutes]);

  const priorityPatterns = useMemo(() => {
    const set = new Set();
    selectedCompanies.forEach((c) => {
      (COMPANY_TRACKS[c] || []).forEach((p) => set.add(p));
    });
    return Array.from(set);
  }, [selectedCompanies]);

  const toggleCompany = (name) => {
    const next = selectedCompanies.includes(name)
      ? selectedCompanies.filter((c) => c !== name)
      : [...selectedCompanies, name];
    updateAppState({ targetCompanies: next });
  };

  const handleSave = () => {
    if (pickedDate) {
      setInterviewDate(pickedDate);
      setSaved(true);
    }
  };

  const formatOffset = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  return (
    <section className="planner-page">
      <div className="rev-hero">
        <div>
          <span className="proof-eyebrow">COMPANY SPRINT PLANNER</span>
          <h1>Realistic plan from your date &amp; free time</h1>
          <p>Never overload a day. Pick your target date, daily minutes, and companies to build an honest sprint schedule.</p>
        </div>
      </div>

      {/* Controls Card */}
      <div className="card sprint-controls">
        <div className="sprint-row">
          <div className="sprint-field">
            <label htmlFor="sprint-date">Target Placement / Interview Date</label>
            <input
              id="sprint-date"
              type="date"
              className="stuck-search"
              value={pickedDate}
              min={(() => {
                const d = new Date();
                d.setDate(d.getDate() + 1);
                return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
              })()}
              onChange={(e) => { setPickedDate(e.target.value); setSaved(false); }}
            />
          </div>
          <div className="sprint-field">
            <label htmlFor="sprint-mins">Daily Free Time: <strong>{dailyMinutes} min/day</strong></label>
            <input
              id="sprint-mins"
              type="range"
              min={30}
              max={240}
              step={15}
              value={dailyMinutes}
              onChange={(e) => updateAppState({ dailyMinutes: Number(e.target.value) })}
            />
          </div>
          <button type="button" className="btn btn-primary" onClick={handleSave} disabled={!pickedDate}>
            {saved ? 'Plan Updated ✓' : 'Generate Sprint Plan'}
          </button>
        </div>

        <div className="sprint-companies">
          <span className="battle-control-label">Target Company Pattern Focus (Optional)</span>
          <div className="rev-filter-row">
            {Object.keys(COMPANY_TRACKS).map((company) => (
              <button
                key={company}
                type="button"
                className={`rev-filter-pill${selectedCompanies.includes(company) ? ' is-active' : ''}`}
                onClick={() => toggleCompany(company)}
              >
                {company}
              </button>
            ))}
          </div>
          {priorityPatterns.length > 0 && (
            <div className="sprint-priority">
              <strong>Prioritize these patterns:</strong> {priorityPatterns.join(' · ')}
            </div>
          )}
        </div>
      </div>

      {/* Sprint Stats */}
      {sprint && (
        <>
          <div className="sprint-stats">
            <div className="card"><strong>{daysLeft}</strong><span>Days Left</span></div>
            <div className="card"><strong>{sprint.capacityPerDay}</strong><span>Modules / Day Cap</span></div>
            <div className="card"><strong>{remaining.length}</strong><span>Modules Left</span></div>
            <div className="card"><strong>{sprint.totalNeededDays}d</strong><span>Estimated Sprint</span></div>
          </div>

          {sprint.overloaded && (
            <div className="card sprint-warning">
              <strong>Heads up:</strong> At <strong>{dailyMinutes} min/day</strong>, {sprint.overflowCount} module(s) spill past your target date. Either increase daily time slightly or focus on your highest-priority company patterns first.
            </div>
          )}

          <div className="rev-list">
            {sprint.schedule.map((day) => (
              <div key={day.dayOffset} className={`card sprint-day${day.dayOffset === 0 ? ' is-today' : ''}`}>
                <div className="sprint-day-head">
                  <strong>{day.dayOffset === 0 ? `Today — ${formatOffset(0)}` : formatOffset(day.dayOffset)}</strong>
                  <span>~{day.estMinutes} min</span>
                </div>
                <div className="sprint-day-mods">
                  {day.modules.map((m) => (
                    <span key={m.id} className="sprint-mod-chip">
                      {m.icon} {m.title}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
