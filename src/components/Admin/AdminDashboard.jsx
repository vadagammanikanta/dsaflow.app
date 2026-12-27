import { useState, useMemo, useCallback } from 'react';
import { getSupportTickets, resolveSupportTicket } from '../../../modules/auth/auth.js';
import { curriculum } from '../../../modules/learning/content_a2z';
import { ADMIN_EMAIL } from '../../../shared/constants.js';
import AdminLogin from './AdminLogin';
import AdminOverview from './AdminOverview';
import AdminUsers from './AdminUsers';
import AdminTickets from './AdminTickets';
import AdminBroadcast from './AdminBroadcast';
import AdminAiAssistant from './AdminAiAssistant';
import AdminAuditLogs from './AdminAuditLogs';
import './admin.css';

const TAB_TITLES = {
  overview: 'System Overview',
  users: 'User Management & Pagination',
  tickets: 'User Support Tickets',
  broadcast: 'Broadcast Communication',
  audit: 'Admin Audit Trail',
  ai: 'Admin Summary Assistant',
};

export default function AdminDashboard() {
  const [adminKey, setAdminKey] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ hasMore: false, nextCursor: null });
  const [loadingMore, setLoadingMore] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionStatus, setActionStatus] = useState('');

  const [expandedUserId, setExpandedUserId] = useState(null);
  const [userSearch, setUserSearch] = useState('');
  const [progressFilter, setProgressFilter] = useState('all');

  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [emailType, setEmailType] = useState('update');
  const [emailTarget, setEmailTarget] = useState('all');
  const [emailSending, setEmailSending] = useState(false);
  const [broadcastResult, setBroadcastResult] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);

  const [aiInput, setAiInput] = useState('');
  const [aiChat, setAiChat] = useState([
    { role: 'ai', content: 'Ready to summarize loaded stats, revenue ledger totals, or draft broadcast copy.' },
  ]);
  const [aiThinking, setAiThinking] = useState(false);

  const showToast = (msg, ms = 4000) => {
    setActionStatus(msg);
    setTimeout(() => setActionStatus(''), ms);
  };

  const fetchAuditLogs = useCallback(async (key = adminKey) => {
    setAuditLoading(true);
    try {
      const res = await fetch('/api/admin-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Key': key },
        body: JSON.stringify({ action: 'GET_AUDIT_LOGS' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load audit logs');
      setAuditLogs(data.logs || []);
    } catch (err) {
      showToast(`Error: ${err.message}`);
    } finally {
      setAuditLoading(false);
    }
  }, [adminKey]);

  const fetchStats = async (key, { cursor = null, append = false } = {}) => {
    if (append) setLoadingMore(true);
    else { setLoading(true); setError(''); }

    try {
      const res = await fetch('/api/admin-stats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Key': key },
        body: JSON.stringify({ limit: 50, ...(cursor ? { cursor } : {}) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to authenticate');

      setStats(data.summary);
      setPagination(data.pagination || { hasMore: false, nextCursor: null });

      const pageUsers = data.users || [
        ...(data.upgradedMembers || []).map((u) => ({ ...u, isPaid: true })),
        ...(data.freeUsers || []).map((u) => ({ ...u, isPaid: false })),
      ];

      setUsers((prev) => (append ? [...prev, ...pageUsers] : pageUsers));

      if (!append) {
        const [allTickets] = await Promise.all([
          getSupportTickets(key),
          fetchAuditLogs(key),
        ]);
        setTickets(allTickets);
        setIsAuthenticated(true);
      }
    } catch (err) {
      if (append) showToast(`Error: ${err.message}`);
      else setError(err.message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const query = userSearch.toLowerCase();
    return users.filter((u) => {
      const matchesSearch =
        (u.name || '').toLowerCase().includes(query) ||
        (u.email || '').toLowerCase().includes(query) ||
        (u.whatsapp && u.whatsapp.includes(query));
      if (!matchesSearch) return false;

      const completedCount = u.completedLessons?.length || 0;
      if (progressFilter === 'no_progress') return completedCount === 0;
      if (progressFilter === 'started') return completedCount > 0 && completedCount < curriculum.length;
      if (progressFilter === 'halfway') return completedCount >= Math.floor(curriculum.length / 2) && completedCount < curriculum.length;
      if (progressFilter === 'completed') return completedCount === curriculum.length;
      if (progressFilter === 'quiz_done') return (u.quizHighScore || 0) > 0;
      return true;
    });
  }, [users, userSearch, progressFilter]);

  const handleManualUpgrade = async (email) => {
    if (!window.confirm(`Grant a manual lifetime upgrade to ${email}? (Recorded in audit logs, excluded from verified revenue.)`)) return;
    setActionStatus(`Upgrading ${email}...`);
    try {
      const res = await fetch('/api/admin-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Key': adminKey },
        body: JSON.stringify({ action: 'MANUAL_UPGRADE', targetEmail: email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upgrade failed');
      showToast(`Success: ${email} upgraded!`);
      fetchStats(adminKey);
    } catch (err) {
      showToast(`Error: ${err.message}`);
    }
  };

  const handleRefreshTickets = async () => {
    setActionStatus('Refreshing tickets...');
    try {
      const allTickets = await getSupportTickets(adminKey);
      setTickets(allTickets);
      showToast('Tickets refreshed!', 2000);
    } catch (err) {
      showToast(`Error: ${err.message}`);
    }
  };

  const handleResolveTicket = async (ticketId) => {
    if (!window.confirm('Mark this support ticket as resolved?')) return;
    setActionStatus('Resolving ticket...');
    try {
      const success = await resolveSupportTicket(ticketId, adminKey);
      if (!success) throw new Error('Failed to resolve support ticket');
      showToast('Success: Ticket resolved!');
      const [allTickets] = await Promise.all([getSupportTickets(adminKey), fetchAuditLogs(adminKey)]);
      setTickets(allTickets);
    } catch (err) {
      showToast(`Error: ${err.message}`);
    }
  };

  const handleSendBulkEmail = async (e) => {
    e.preventDefault();
    const targetLabel = emailTarget === 'all' ? 'ALL users' : emailTarget === 'premium' ? 'Premium members only' : 'Free/Trial users only';
    if (!window.confirm(`Send "${emailSubject}" to ${targetLabel}? This cannot be undone.`)) return;
    setEmailSending(true);
    setBroadcastResult(null);
    setActionStatus('📤 Broadcasting via Resend...');
    try {
      const res = await fetch('/api/send-bulk-emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Key': adminKey },
        body: JSON.stringify({ subject: emailSubject, message: emailBody, emailType, target: emailTarget }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send broadcast');
      setBroadcastResult(data);
      if (data.domainError) {
        showToast('⚠️ Domain not verified — see instructions.', 8000);
      } else {
        showToast(`✅ Sent ${data.sentCount} of ${data.totalUsers} emails!`, 8000);
        if (data.sentCount > 0) { setEmailSubject(''); setEmailBody(''); }
      }
      fetchAuditLogs(adminKey);
    } catch (err) {
      showToast(`❌ Error: ${err.message}`, 8000);
    } finally {
      setEmailSending(false);
    }
  };

  const handleTestSend = async () => {
    if (!emailSubject || !emailBody) {
      showToast('⚠️ Fill in Subject and Message first.', 3000);
      return;
    }
    setEmailSending(true);
    setBroadcastResult(null);
    try {
      const res = await fetch('/api/send-bulk-emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Key': adminKey },
        body: JSON.stringify({ subject: emailSubject, message: emailBody, emailType, target: 'all', test_mode: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Test send failed');
      setBroadcastResult(data);
      showToast(`✅ Test email sent to ${ADMIN_EMAIL}`, 6000);
    } catch (err) {
      showToast(`❌ Error: ${err.message}`, 6000);
    } finally {
      setEmailSending(false);
    }
  };

  const handleAiSubmit = (e) => {
    e.preventDefault();
    if (!aiInput.trim()) return;
    const msg = aiInput.trim();
    setAiChat((prev) => [...prev, { role: 'admin', content: msg }]);
    setAiInput('');
    setAiThinking(true);

    setTimeout(() => {
      const lower = msg.toLowerCase();
      let response;
      if (lower.includes('email') || lower.includes('draft')) {
        response = 'Draft suggestion:\n\n**Subject:** Important Update to your dsaflow.app Account\n\nWe recently shipped server-verified checkout, Java Arena fixes, and hidden-test judging. Log in to check them out!';
      } else if (lower.includes('stats') || lower.includes('revenue') || lower.includes('users')) {
        response = `Loaded KPIs: **${stats?.totalUsers || 0}** users, **${stats?.upgradedMembers || 0}** premium members (**${stats?.verifiedPaymentCount || 0}** verified payments), verified net revenue **${stats?.revenue || '₹0'}**, and **${stats?.freeTrialExpired || 0}** expired trials.`;
      } else {
        response = 'Ask about **stats/revenue** or **email drafts** for quick summaries based on your loaded dashboard data.';
      }
      setAiChat((prev) => [...prev, { role: 'ai', content: response }]);
      setAiThinking(false);
    }, 300);
  };

  if (!isAuthenticated) {
    return (
      <AdminLogin
        adminKey={adminKey}
        setAdminKey={setAdminKey}
        onSubmit={(e) => { e.preventDefault(); fetchStats(adminKey); }}
        loading={loading}
        error={error}
      />
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-icon">⚡</span>
          <span>dsaflow.app <span className="admin-badge">ADMIN</span></span>
        </div>
        <nav className="admin-nav">
          <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>📊 Overview</button>
          <button className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>👥 User Management</button>
          <button className={activeTab === 'tickets' ? 'active' : ''} onClick={() => { setActiveTab('tickets'); handleRefreshTickets(); }}>🎫 Support Tickets</button>
          <button className={activeTab === 'broadcast' ? 'active' : ''} onClick={() => setActiveTab('broadcast')}>✉️ Broadcast Emails</button>
          <button className={activeTab === 'audit' ? 'active' : ''} onClick={() => { setActiveTab('audit'); fetchAuditLogs(); }}>🛡️ Audit Logs</button>
          <button className={activeTab === 'ai' ? 'active' : ''} onClick={() => setActiveTab('ai')}>🧠 Summary Assistant</button>
        </nav>
        <div className="admin-footer">
          <button onClick={() => { setIsAuthenticated(false); setAdminKey(''); }} className="admin-logout-btn">Sign Out</button>
        </div>
      </div>

      <div className="admin-content">
        <header className="admin-header">
          <h1>{TAB_TITLES[activeTab] || 'Admin'}</h1>
          {actionStatus && <div className="admin-action-toast">{actionStatus}</div>}
        </header>

        <div className="admin-main">
          {activeTab === 'overview' && <AdminOverview stats={stats} />}

          {activeTab === 'users' && (
            <AdminUsers
              filteredUsers={filteredUsers}
              userSearch={userSearch}
              setUserSearch={setUserSearch}
              progressFilter={progressFilter}
              setProgressFilter={setProgressFilter}
              expandedUserId={expandedUserId}
              setExpandedUserId={setExpandedUserId}
              onManualUpgrade={handleManualUpgrade}
              onDraftEmail={(u, count) => {
                setEmailTarget('free');
                setEmailSubject(`Hi ${(u.name || 'Student').split(' ')[0]}, keep up the great DSA progress!`);
                setEmailBody(`Hey ${(u.name || 'Student').split(' ')[0]},\n\nWe noticed you have completed ${count} modules on dsaflow.app! Keep up the great work.`);
                setActiveTab('broadcast');
              }}
              pagination={pagination}
              loadingMore={loadingMore}
              onLoadMore={() => fetchStats(adminKey, { cursor: pagination.nextCursor, append: true })}
            />
          )}

          {activeTab === 'tickets' && (
            <AdminTickets tickets={tickets} onRefresh={handleRefreshTickets} onResolve={handleResolveTicket} />
          )}

          {activeTab === 'broadcast' && (
            <AdminBroadcast
              emailSubject={emailSubject}
              setEmailSubject={setEmailSubject}
              emailBody={emailBody}
              setEmailBody={setEmailBody}
              emailType={emailType}
              setEmailType={setEmailType}
              emailTarget={emailTarget}
              setEmailTarget={setEmailTarget}
              emailSending={emailSending}
              broadcastResult={broadcastResult}
              previewMode={previewMode}
              setPreviewMode={setPreviewMode}
              onSendBulk={handleSendBulkEmail}
              onTestSend={handleTestSend}
            />
          )}

          {activeTab === 'audit' && (
            <AdminAuditLogs logs={auditLogs} loading={auditLoading} onRefresh={() => fetchAuditLogs()} />
          )}

          {activeTab === 'ai' && (
            <AdminAiAssistant
              aiChat={aiChat}
              aiThinking={aiThinking}
              aiInput={aiInput}
              setAiInput={setAiInput}
              onSubmit={handleAiSubmit}
            />
          )}
        </div>
      </div>
    </div>
  );
}
