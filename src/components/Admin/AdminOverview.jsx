export default function AdminOverview({ stats }) {
  if (!stats) return null;

  return (
    <div className="admin-overview">
      <div className="admin-stat-cards">
        <div className="admin-stat-card">
          <div className="stat-label">Total Users</div>
          <div className="stat-value">{stats.totalUsers}</div>
        </div>
        <div className="admin-stat-card premium">
          <div className="stat-label">Premium Members</div>
          <div className="stat-value">{stats.upgradedMembers}</div>
        </div>
        <div className="admin-stat-card revenue">
          <div className="stat-label">Verified Net Revenue</div>
          <div className="stat-value">{stats.revenue}</div>
        </div>
        <div className="admin-stat-card warning">
          <div className="stat-label">Trials Expired</div>
          <div className="stat-value">{stats.freeTrialExpired}</div>
        </div>
      </div>

      <div className="admin-info-panel">
        <h3>Revenue &amp; Ledger Summary</h3>
        <p>
          Calculated strictly from verified Razorpay transactions minus refunds (manual admin upgrades excluded).
          Verified payments: <strong>{stats.verifiedPaymentCount ?? 0}</strong> · Active trials:{' '}
          <strong>{stats.freeTrialActive ?? 0}</strong> · Last refresh: {stats.generatedAt}
        </p>
      </div>
    </div>
  );
}
