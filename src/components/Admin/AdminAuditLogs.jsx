export default function AdminAuditLogs({ logs, loading, onRefresh }) {
  return (
    <div className="admin-tickets">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '14px' }}>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="admin-btn-small"
          style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem', background: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent-cyan)', borderColor: 'rgba(6, 182, 212, 0.3)' }}
        >
          {loading ? 'Loading...' : '🔄 Refresh Audit Logs'}
        </button>
      </div>

      {logs.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '40px' }}>
          No admin audit log entries recorded yet.
        </p>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Action</th>
                <th>Details</th>
                <th>IP</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((entry) => (
                <tr key={entry.id}>
                  <td><small>{entry.createdAt ? new Date(entry.createdAt).toLocaleString() : 'N/A'}</small></td>
                  <td><span className="status-badge paid">{entry.action}</span></td>
                  <td>
                    <small>
                      {entry.targetEmail && `User: ${entry.targetEmail} `}
                      {entry.ticketId && `Ticket: ${entry.ticketId} `}
                      {entry.subject && `Broadcast: "${entry.subject}" (${entry.sentCount}/${entry.totalUsers})`}
                    </small>
                  </td>
                  <td><small>{entry.ip || '—'}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
