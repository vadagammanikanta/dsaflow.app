export default function AdminTickets({ tickets, onRefresh, onResolve }) {
  return (
    <div className="admin-tickets">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '14px' }}>
        <button
          onClick={onRefresh}
          className="admin-btn-small"
          style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem', background: 'rgba(124, 77, 255, 0.1)', color: 'var(--accent-purple)', borderColor: 'rgba(124, 77, 255, 0.3)' }}
        >
          🔄 Refresh Tickets
        </button>
      </div>
      {tickets.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '40px' }}>
          No support tickets found in database.
        </p>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Verified</th>
                <th>Subject</th>
                <th>Message</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t, idx) => (
                <tr key={t.id || idx}>
                  <td><strong>{t.name}</strong></td>
                  <td><small>{t.email}</small></td>
                  <td>{t.identityVerified ? '✓' : '—'}</td>
                  <td>
                    <span className="status-badge free" style={{ textTransform: 'capitalize' }}>
                      {t.subject}
                    </span>
                  </td>
                  <td style={{ maxWidth: '300px', whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: '0.85rem' }}>
                    {t.message}
                  </td>
                  <td>
                    <small>{t.createdAt ? new Date(t.createdAt).toLocaleString() : 'N/A'}</small>
                  </td>
                  <td>
                    {t.status === 'resolved' ? (
                      <span className="status-badge paid">Resolved</span>
                    ) : (
                      <span className="status-badge free" style={{ background: 'rgba(255, 152, 0, 0.1)', color: '#ff9800', border: '1px solid rgba(255, 152, 0, 0.3)' }}>
                        Pending
                      </span>
                    )}
                  </td>
                  <td>
                    {t.status !== 'resolved' && (
                      <button
                        className="admin-btn-small"
                        onClick={() => onResolve(t.id || t.createdAt)}
                        style={{ background: 'rgba(0, 255, 128, 0.1)', color: '#00ff80', borderColor: 'rgba(0, 255, 128, 0.3)' }}
                      >
                        Resolve
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
