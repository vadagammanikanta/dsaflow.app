import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { curriculum, roadmapPhases } from '../../../modules/learning/content_a2z';
import { isRevisionDueForId } from '../../../shared/revision.js';
import { todayStr } from '../../../shared/dates.js';

export default function Roadmap() {
  const { appState, updateAppState } = useApp();
  const navigate = useNavigate();
  const today = todayStr();

  const getDiffColor = (difficulty) => {
    if (difficulty === 'Beginner') return 'var(--accent-emerald)';
    if (difficulty === 'Intermediate') return 'var(--accent-amber)';
    return 'var(--accent-rose)';
  };

  const handleNodeClick = (lessonId) => {
    updateAppState({ activeLessonId: lessonId });
    navigate('/learn');
  };

  const completedCount = (appState.completedLessons || []).length;
  const dueCount = roadmapPhases.reduce((total, phase) => (
    total + phase.nodes.filter((id) => isRevisionDueForId(appState.revisionQueue, id, today)).length
  ), 0);

  return (
    <section className="tab-pane active" id="roadmap" style={{ display: 'grid', gap: '20px' }}>
      <div className="roadmap-header skillmap-header">
        <div>
          <h2>Living Skill Map</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Nodes light up as you master them and gently fade when spaced revision is due. Click any node to open.
          </p>
        </div>
        <div className="skillmap-legend">
          <span className="legend-chip is-mastered"><i /> Mastered ({completedCount})</span>
          <span className="legend-chip is-due"><i /> Revision Due ({dueCount})</span>
          <span className="legend-chip is-pending"><i /> Up Next</span>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/revisions')}>
            Open Revisions →
          </button>
        </div>
      </div>

      <div className="roadmap-flow" id="roadmap-flow">
        {roadmapPhases.map((phase, phaseIdx) => {
          const phaseDone = phase.nodes.filter((id) => (appState.completedLessons || []).includes(id)).length;
          return (
            <div key={phaseIdx} className="roadmap-phase">
              <div className="skillmap-phase-head">
                <div className="roadmap-phase-label">{phase.label}</div>
                <span className="skillmap-phase-pct">{phaseDone}/{phase.nodes.length}</span>
              </div>

              <div className="roadmap-nodes-row">
                {phase.nodes.map(nodeId => {
                  const lesson = curriculum.find(t => t.id === nodeId);
                  if (!lesson) return null;
                  const isCompleted = appState.completedLessons.includes(nodeId);
                  const isDue = isRevisionDueForId(appState.revisionQueue, nodeId, today);
                  const isQuiz = lesson.type === 'quiz';

                  return (
                    <div
                      key={nodeId}
                      className={`roadmap-node skillmap-node ${isQuiz ? 'quiz-node' : ''} ${isCompleted ? 'completed is-mastered' : ''} ${isDue ? 'is-revision-due' : ''}`}
                      onClick={() => handleNodeClick(nodeId)}
                      style={isQuiz ? { border: '1px dashed var(--accent-rose)', background: 'rgba(244, 63, 94, 0.04)' } : {}}
                    >
                      <div className="roadmap-node-dot" style={isQuiz ? { background: 'var(--accent-rose)' } : {}}></div>
                      <div style={{ flex: 1 }}>{lesson.icon} {lesson.title}</div>
                      {isDue ? (
                        <span className="skillmap-due-pill">Revise</span>
                      ) : (
                        <div style={{
                          fontSize: '0.7rem',
                          color: isQuiz ? 'var(--accent-rose)' : getDiffColor(lesson.difficulty),
                          fontWeight: 700,
                        }}>
                          {isQuiz ? 'QUIZ' : lesson.difficulty[0]}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
