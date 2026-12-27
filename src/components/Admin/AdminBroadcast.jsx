import { ADMIN_EMAIL } from '../../../shared/constants.js';

const QUICK_TEMPLATES = [
  {
    label: '🎯 New Feature',
    subject: 'New Feature Just Launched on dsaflow.app!',
    body: 'We are thrilled to announce a brand new feature on dsaflow.app. Log in now to experience it firsthand and level up your DSA prep!\n\nAs always, your feedback helps us grow.',
  },
  {
    label: '📅 Weekly Tip',
    subject: 'Your Weekly DSA Tip',
    body: 'Here is your weekly DSA interview tip from the dsaflow.app team:\n\nAlways define your DP state in one clear English sentence before writing any code.\n\nKeep grinding — placements are within reach!',
  },
  {
    label: '🎉 Offer',
    subject: 'Upgrade to dsaflow.app Lifetime Premium',
    body: 'Unlock lifetime access to all 42 DSA modules, Groq-powered AI tutor, coding arena with hidden tests, and interactive visualizers for a one-time fee of ₹99.',
  },
];

export default function AdminBroadcast({
  emailSubject,
  setEmailSubject,
  emailBody,
  setEmailBody,
  emailType,
  setEmailType,
  emailTarget,
  setEmailTarget,
  emailSending,
  broadcastResult,
  previewMode,
  setPreviewMode,
  onSendBulk,
  onTestSend,
}) {
  return (
    <div className="admin-broadcast">
      <div
        style={{
          background: 'rgba(245,158,11,0.08)',
          border: '1px solid rgba(245,158,11,0.3)',
          borderRadius: '12px',
          padding: '16px 20px',
          marginBottom: '20px',
          display: 'flex',
          gap: '14px',
          alignItems: 'flex-start',
        }}
      >
        <span style={{ fontSize: '1.4rem', flexShrink: 0 }}>⚠️</span>
        <div style={{ flex: 1 }}>
          <p style={{ color: '#f59e0b', fontWeight: 700, margin: '0 0 4px', fontSize: '0.95rem' }}>
            Resend Domain Verification Required for Broadcasting
          </p>
          <p style={{ color: '#94a3b8', fontSize: '0.83rem', margin: '0 0 10px', lineHeight: 1.6 }}>
            On Resend&apos;s free plan you can only send to <strong style={{ color: '#fbbf24' }}>{ADMIN_EMAIL}</strong>.
            Messages are HTML-escaped on the server before delivery.
          </p>
          <a
            href="https://resend.com/domains"
            target="_blank"
            rel="noreferrer"
            style={{ display: 'inline-block', background: '#f59e0b', color: '#0f172a', fontWeight: 700, fontSize: '0.8rem', padding: '6px 14px', borderRadius: '6px', textDecoration: 'none' }}
          >
            🔗 Add Domain on Resend →
          </a>
        </div>
      </div>

      <div className="broadcast-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <h3 style={{ margin: 0 }}>📧 Compose Broadcast Email</h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', background: 'rgba(6,182,212,0.08)', padding: '4px 10px', borderRadius: '999px', border: '1px solid rgba(6,182,212,0.2)' }}>
            Plain-text safe (HTML escaped)
          </span>
        </div>
        <p className="broadcast-desc">Send updates to your users via Resend (batched for reliability).</p>

        <form onSubmit={onSendBulk}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label>📂 Email Type</label>
              <select value={emailType} onChange={(e) => setEmailType(e.target.value)} className="admin-input" style={{ cursor: 'pointer' }}>
                <option value="update">🔔 Platform Update</option>
                <option value="announcement">📢 Announcement</option>
                <option value="promotion">🎉 Promotion / Offer</option>
                <option value="alert">⚠️ Important Alert</option>
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>🎯 Target Audience</label>
              <select value={emailTarget} onChange={(e) => setEmailTarget(e.target.value)} className="admin-input" style={{ cursor: 'pointer' }}>
                <option value="all">👥 All Users</option>
                <option value="premium">⭐ Premium Members Only</option>
                <option value="free">🆓 Free / Trial Users Only</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>✉️ Email Subject</label>
            <input
              type="text"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              placeholder="e.g. Exciting New Features Just Dropped!"
              className="admin-input"
              required
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ margin: 0 }}>📝 Message Body</label>
              <button
                type="button"
                onClick={() => setPreviewMode((p) => !p)}
                style={{ background: previewMode ? 'rgba(6,182,212,0.15)' : 'rgba(255,255,255,0.05)', border: '1px solid rgba(6,182,212,0.3)', color: '#06b6d4', borderRadius: '6px', padding: '4px 12px', fontSize: '0.78rem', cursor: 'pointer', fontWeight: 600 }}
              >
                {previewMode ? '✏️ Edit' : '👁️ Preview'}
              </button>
            </div>

            {previewMode ? (
              <div
                style={{
                  background: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  padding: '20px',
                  minHeight: '180px',
                  color: '#cbd5e1',
                  fontSize: '14px',
                  lineHeight: '1.7',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {emailBody || 'Nothing to preview yet...'}
              </div>
            ) : (
              <textarea
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder="Write your message here. Line breaks are preserved and HTML is safely escaped."
                className="admin-textarea"
                rows={9}
                required
              />
            )}
          </div>

          <div style={{ marginBottom: '20px' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Quick Templates:
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {QUICK_TEMPLATES.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => { setEmailSubject(t.subject); setEmailBody(t.body); }}
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)', borderRadius: '6px', padding: '5px 12px', fontSize: '0.78rem', cursor: 'pointer' }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '10px' }}>
            <button type="submit" className="admin-btn-primary" disabled={emailSending}>
              {emailSending
                ? 'Broadcasting...'
                : `🚀 Send to ${emailTarget === 'all' ? 'All Users' : emailTarget === 'premium' ? 'Premium Members' : 'Free Users'}`}
            </button>
            <button
              type="button"
              onClick={onTestSend}
              disabled={emailSending}
              style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.35)', color: '#f59e0b', borderRadius: '8px', padding: '12px 18px', fontWeight: 700, fontSize: '0.85rem', cursor: emailSending ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap' }}
            >
              🧪 Test Send
            </button>
          </div>
        </form>
      </div>

      {broadcastResult && (
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: '12px', padding: '20px 24px', marginTop: '20px' }}>
          <h4 style={{ margin: '0 0 10px' }}>
            {broadcastResult.test_mode
              ? '🧪 Test Email Sent'
              : broadcastResult.domainError
                ? '🔒 Domain Verification Needed'
                : broadcastResult.sentCount > 0 ? '✅ Broadcast Complete' : '❌ Broadcast Failed'}
          </h4>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: 0 }}>
            Sent: <strong>{broadcastResult.sentCount ?? 0}</strong> / {broadcastResult.totalUsers ?? 0}
            {broadcastResult.failures?.length > 0 && ` · Failed: ${broadcastResult.failures.length}`}
          </p>
        </div>
      )}
    </div>
  );
}
