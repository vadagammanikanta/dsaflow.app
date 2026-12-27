export default function AdminLogin({ adminKey, setAdminKey, onSubmit, loading, error }) {
  return (
    <div className="admin-login-wrapper">
      <div className="admin-login-card">
        <div className="admin-lock-icon">🔒</div>
        <h2>Admin Secure Access</h2>
        <p>Please enter the administrator passphrase.</p>
        <form onSubmit={onSubmit}>
          <input
            type="password"
            placeholder="Admin Key..."
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            className="admin-input"
            required
          />
          {error && <div className="admin-error">{error}</div>}
          <button type="submit" className="admin-btn" disabled={loading}>
            {loading ? 'Authenticating...' : 'Enter System'}
          </button>
        </form>
      </div>
    </div>
  );
}
