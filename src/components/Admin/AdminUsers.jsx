import React from 'react';
import { curriculum } from '../../../modules/learning/content_a2z';

function LanguageBadge({ lang }) {
  const l = (lang || '').toLowerCase();
  if (l === 'javascript' || l === 'js') return <span className="admin-lang-badge js">⚡ JS</span>;
  if (l === 'python' || l === 'py') return <span className="admin-lang-badge python">🐍 Python</span>;
  if (l === 'java') return <span className="admin-lang-badge java">☕ Java</span>;
  if (l === 'cpp' || l === 'c++') return <span className="admin-lang-badge cpp">🛠️ C++</span>;
  return <span className="admin-lang-badge default">💻 {lang || 'JS'}</span>;
}

export default function AdminUsers({
  filteredUsers,
  userSearch,
  setUserSearch,
  progressFilter,
  setProgressFilter,
  expandedUserId,
  setExpandedUserId,
  onManualUpgrade,
  onDraftEmail,
  pagination,
  loadingMore,
  onLoadMore,
}) {
  return (
    <div className="admin-users">
      <div className="admin-filter-bar" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '20px' }}>
        <div className="filter-group">
          <input
            type="text"
            placeholder="Search loaded users by name, email, or WhatsApp..."
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            className="admin-input"
            style={{ margin: 0 }}
          />
        </div>
        <div className="filter-group select-wrapper">
          <select
            value={progressFilter}
            onChange={(e) => setProgressFilter(e.target.value)}
            className="admin-input"
            style={{ margin: 0, cursor: 'pointer' }}
          >
            <option value="all">📊 All Progress Levels</option>
            <option value="no_progress">🔴 No Progress (0 modules)</option>
            <option value="started">🟡 Started (1+ modules)</option>
            <option value="halfway">🔵 Halfway Done ({Math.floor(curriculum.length / 2)}+ modules)</option>
            <option value="completed">🟢 Fully Completed ({curriculum.length}/{curriculum.length})</option>
            <option value="quiz_done">🏆 Quiz Attempted</option>
          </select>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th style={{ width: '40px', textAlign: 'center' }} />
              <th>Name</th>
              <th>Email</th>
              <th>Status</th>
              <th>Progress</th>
              <th>Quiz Score</th>
              <th>Lang</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u, i) => {
              const completedCount = u.completedLessons?.length || 0;
              const progressPct = curriculum.length
                ? Math.min(100, Math.round((completedCount / curriculum.length) * 100))
                : 0;
              const isExpanded = expandedUserId === u.email;

              return (
                <React.Fragment key={u.docId || u.email || i}>
                  <tr
                    className={`user-row ${isExpanded ? 'row-expanded' : ''}`}
                    onClick={() => setExpandedUserId(isExpanded ? null : u.email)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="expand-indicator-cell" style={{ textAlign: 'center' }}>
                      <span
                        className={`expand-arrow ${isExpanded ? 'expanded' : ''}`}
                        style={{ display: 'inline-block', transform: isExpanded ? 'rotate(90deg)' : 'none', color: 'var(--text-secondary)' }}
                      >
                        ▶
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--text-primary)' }}>{u.name}</strong>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      {u.isPaid ? (
                        <span className="status-badge paid">
                          {u.paymentVerified ? 'Premium (Verified)' : 'Premium (Manual)'}
                        </span>
                      ) : (
                        <span className="status-badge free">{u.status || 'Free/Trial'}</span>
                      )}
                    </td>
                    <td>
                      <div className="admin-progress-cell" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div className="progress-bar-container" style={{ width: '100px', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
                          <div className="progress-bar-fill" style={{ width: `${progressPct}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-purple), var(--accent-cyan))' }} />
                        </div>
                        <span className="progress-text" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {completedCount}/{curriculum.length} ({progressPct}%)
                        </span>
                      </div>
                    </td>
                    <td>
                      {u.quizHighScore ? (
                        <span className="quiz-score-badge high" style={{ background: 'rgba(0, 255, 128, 0.1)', color: '#00ff80', border: '1px solid rgba(0, 255, 128, 0.3)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                          {u.quizHighScore}%
                        </span>
                      ) : (
                        <span className="quiz-score-badge none" style={{ color: 'var(--text-muted)' }}>—</span>
                      )}
                    </td>
                    <td><LanguageBadge lang={u.selectedLanguage} /></td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {!u.isPaid && (
                          <button className="admin-btn-small" onClick={() => onManualUpgrade(u.email)}>
                            ✨ Upgrade
                          </button>
                        )}
                        {u.whatsapp && (
                          <a
                            href={`https://wa.me/${u.whatsapp.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="admin-btn-small"
                            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', background: 'rgba(37, 211, 102, 0.1)', color: '#25D366', borderColor: 'rgba(37, 211, 102, 0.3)' }}
                            title="Contact via WhatsApp"
                          >
                            💬 Chat
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="detail-expanded-row" style={{ background: 'rgba(255, 255, 255, 0.01)' }}>
                      <td colSpan={8} className="detail-expanded-cell" style={{ padding: '20px 24px', borderTop: 'none', borderBottom: '1px solid var(--border-glass)' }}>
                        <div className="detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
                          <div className="detail-meta-panel" style={{ borderRight: '1px solid var(--border-glass)', paddingRight: '20px' }}>
                            <h3 style={{ margin: '0 0 16px', fontSize: '1rem', color: 'var(--accent-cyan)' }}>👤 User Insight</h3>
                            <table className="meta-detail-table" style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
                              <tbody>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                  <td style={{ padding: '8px 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>WhatsApp:</td>
                                  <td style={{ padding: '8px 0', textAlign: 'right', fontSize: '0.85rem' }}>{u.whatsapp || 'Not provided'}</td>
                                </tr>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                  <td style={{ padding: '8px 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Signup Date:</td>
                                  <td style={{ padding: '8px 0', textAlign: 'right', fontSize: '0.85rem' }}>{u.signupDate || 'N/A'}</td>
                                </tr>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                  <td style={{ padding: '8px 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Last Sync:</td>
                                  <td style={{ padding: '8px 0', textAlign: 'right', fontSize: '0.85rem' }}>{u.lastSynced || 'Never'}</td>
                                </tr>
                                {u.paymentId && (
                                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                    <td style={{ padding: '8px 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Payment ID:</td>
                                    <td style={{ padding: '8px 0', textAlign: 'right', fontSize: '0.8rem' }}>
                                      <code style={{ color: 'var(--accent-purple)' }}>{u.paymentId}</code>
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>

                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              {!u.isPaid && (
                                <button
                                  className="admin-btn-primary"
                                  style={{ padding: '6px 12px', fontSize: '0.78rem', width: 'auto' }}
                                  onClick={() => onManualUpgrade(u.email)}
                                >
                                  Grant Lifetime Upgrade
                                </button>
                              )}
                              <button
                                className="admin-btn"
                                style={{ padding: '6px 12px', fontSize: '0.78rem', width: 'auto', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--border-glass)' }}
                                onClick={() => onDraftEmail(u, completedCount)}
                              >
                                ✉️ Draft Email
                              </button>
                            </div>
                          </div>

                          <div className="detail-progress-panel">
                            <h3 style={{ margin: '0 0 8px', fontSize: '1rem', color: 'var(--accent-purple)' }}>Curriculum Mastery Checklist</h3>
                            <div className="curriculum-check-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px', maxHeight: '250px', overflowY: 'auto', paddingRight: '8px' }}>
                              {curriculum.map((lesson) => {
                                const isCompleted = u.completedLessons?.includes(lesson.id);
                                return (
                                  <div
                                    key={lesson.id}
                                    className="curriculum-check-item"
                                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', background: isCompleted ? 'rgba(0, 255, 128, 0.04)' : 'rgba(255,255,255,0.01)', border: '1px solid var(--border-glass)', borderRadius: '6px', fontSize: '0.8rem' }}
                                    title={`${lesson.title} (${lesson.category} - ${lesson.difficulty})`}
                                  >
                                    <span>{isCompleted ? '🟢' : '⚪'}</span>
                                    <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: isCompleted ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                                      {lesson.title}
                                    </span>
                                    <span style={{ fontSize: '0.65rem', background: 'var(--bg-input)', color: 'var(--text-secondary)', padding: '1px 4px', borderRadius: '3px' }}>
                                      P{lesson.phase}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                  No users matching search or filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pagination?.hasMore && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
          <button
            className="admin-btn-small"
            style={{ width: 'auto', padding: '8px 20px', fontSize: '0.85rem' }}
            onClick={onLoadMore}
            disabled={loadingMore}
          >
            {loadingMore ? 'Loading more users...' : 'Load More Users'}
          </button>
        </div>
      )}
    </div>
  );
}
