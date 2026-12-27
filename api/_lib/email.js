import { Resend } from 'resend';
import { ADMIN_EMAIL, FROM_EMAIL, PUBLIC_APP_URL } from '../../shared/constants.js';
import { escapeHtml } from '../../shared/validation.js';

export function buildWelcomeEmailHtml({ name, email, whatsapp }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeWhatsapp = escapeHtml(whatsapp || 'N/A');
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0; padding:0; background:#0f172a; font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:600px; margin:0 auto; padding:40px 20px;">
    <div style="text-align:center; margin-bottom:32px;">
      <h1 style="color:#06b6d4; font-size:28px; margin:0; letter-spacing:-1px;">dsaflow.app</h1>
      <p style="color:#475569; font-size:13px; margin:4px 0 0;">FAANG Placement Prep</p>
    </div>
    <div style="background:#1e293b; border-radius:16px; padding:40px; border:1px solid #334155;">
      <div style="text-align:center; margin-bottom:24px;">
        <span style="background:#022c22; color:#4ade80; padding:8px 20px; border-radius:999px; font-size:13px; font-weight:600; border:1px solid #166534;">Welcome Aboard!</span>
      </div>
      <h2 style="color:#f1f5f9; font-size:22px; text-align:center; margin:0 0 6px;">Hey ${safeName}!</h2>
      <h3 style="color:#06b6d4; font-size:20px; text-align:center; margin:0 0 24px;">Your free account is active</h3>
      <div style="height:1px; background:#334155; margin:24px 0;"></div>
      <p style="color:#cbd5e1; font-size:15px; line-height:1.7; margin:0 0 20px;">
        Your <strong style="color:#4ade80;">24-hour Free Trial</strong> is now live. Explore the full A-Z DSA roadmap, Monaco coding arena, visualizers, and Groq-powered AI tutor — then upgrade anytime for lifetime access.
      </p>
      <div style="background:#0f172a; border-radius:12px; padding:20px; margin-bottom:28px; border:1px solid #1e3a8a;">
        <p style="color:#64748b; font-size:12px; margin:0 0 12px; text-transform:uppercase; letter-spacing:1px;">Account Details</p>
        <table style="width:100%; border-collapse:collapse; font-size:14px; color:#94a3b8;">
          <tr><td style="padding:4px 0;"><strong>Email:</strong></td><td style="text-align:right; color:#f1f5f9;">${safeEmail}</td></tr>
          <tr><td style="padding:4px 0;"><strong>WhatsApp:</strong></td><td style="text-align:right; color:#f1f5f9;">${safeWhatsapp}</td></tr>
        </table>
      </div>
      <div style="text-align:center;">
        <a href="${PUBLIC_APP_URL}" style="display:inline-block; background:#06b6d4; color:#0f172a; font-weight:700; font-size:15px; padding:14px 40px; border-radius:8px; text-decoration:none;">Start Learning →</a>
      </div>
    </div>
    <div style="text-align:center; margin-top:32px;">
      <p style="color:#475569; font-size:12px; margin:0;">© 2026 dsaflow.app · All rights reserved</p>
    </div>
  </div>
</body>
</html>`;
}

export function buildPremiumEmailHtml({ name, whatsapp, paymentId }) {
  const safeName = escapeHtml(name);
  const safeWhatsapp = escapeHtml(whatsapp || 'N/A');
  const safePaymentId = escapeHtml(paymentId || 'N/A');
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0; padding:0; background:#0f172a; font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:600px; margin:0 auto; padding:40px 20px;">
    <div style="text-align:center; margin-bottom:32px;">
      <h1 style="color:#a78bfa; font-size:28px; margin:0; letter-spacing:-1px;">dsaflow.app</h1>
      <p style="color:#475569; font-size:13px; margin:4px 0 0;">FAANG Placement Prep · Premium</p>
    </div>
    <div style="background:#1e293b; border-radius:16px; padding:40px; border:1px solid #334155;">
      <div style="text-align:center; margin-bottom:24px;">
        <span style="background:linear-gradient(135deg,#7c3aed,#2563eb); color:#fff; padding:10px 24px; border-radius:999px; font-size:14px; font-weight:700;">Lifetime Premium Activated</span>
      </div>
      <h2 style="color:#f1f5f9; font-size:22px; text-align:center; margin:0 0 6px;">Congratulations, ${safeName}!</h2>
      <p style="color:#94a3b8; text-align:center; font-size:15px; margin:0 0 24px;">You are now an official lifetime premium member of dsaflow.app.</p>
      <div style="height:1px; background:#334155; margin:24px 0;"></div>
      <div style="background:rgba(124,77,255,0.06); border:1px solid rgba(124,77,255,0.2); border-radius:12px; padding:20px; margin-bottom:28px;">
        <p style="color:#a78bfa; font-size:12px; text-transform:uppercase; letter-spacing:1px; margin:0 0 12px; font-weight:700;">Payment Information</p>
        <table style="width:100%; border-collapse:collapse; font-size:14px; color:#94a3b8;">
          <tr><td style="padding:4px 0;"><strong>Receipt ID:</strong></td><td style="text-align:right; font-family:monospace; color:#f1f5f9;">${safePaymentId}</td></tr>
          <tr><td style="padding:4px 0;"><strong>Access Plan:</strong></td><td style="text-align:right; color:#f1f5f9;">Lifetime Premium (One-Time)</td></tr>
          <tr><td style="padding:4px 0;"><strong>WhatsApp:</strong></td><td style="text-align:right; color:#f1f5f9;">${safeWhatsapp}</td></tr>
        </table>
      </div>
      <div style="text-align:center;">
        <a href="${PUBLIC_APP_URL}" style="display:inline-block; background:linear-gradient(135deg,#7c3aed,#2563eb); color:#fff; font-weight:700; font-size:15px; padding:14px 40px; border-radius:8px; text-decoration:none;">Start Coding Now →</a>
      </div>
    </div>
    <div style="text-align:center; margin-top:32px;">
      <p style="color:#475569; font-size:12px; margin:0;">Support: <a href="mailto:${ADMIN_EMAIL}" style="color:#a78bfa;">${ADMIN_EMAIL}</a></p>
      <p style="color:#334155; font-size:11px; margin:6px 0 0;">© 2026 dsaflow.app · All rights reserved</p>
    </div>
  </div>
</body>
</html>`;
}

export function buildAdminNotificationHtml({ isWelcome, name, email, whatsapp, paymentId }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeWhatsapp = escapeHtml(whatsapp || 'N/A');
  const safePaymentId = escapeHtml(paymentId || 'N/A');
  return `<!DOCTYPE html>
<html>
<body style="font-family:Arial,sans-serif; max-width:600px; margin:20px auto; padding:20px; border:1px solid #e0e0e0; border-radius:8px; background:#ffffff;">
  <h2 style="color:#0f172a;">${isWelcome ? 'New User Registration' : 'New Premium Upgrade'}</h2>
  <table style="width:100%; border-collapse:collapse; font-size:14px;">
    <tr><td style="padding:6px 0; width:130px;"><strong>Name:</strong></td><td>${safeName}</td></tr>
    <tr><td style="padding:6px 0;"><strong>Email:</strong></td><td>${safeEmail}</td></tr>
    <tr><td style="padding:6px 0;"><strong>WhatsApp:</strong></td><td>${safeWhatsapp}</td></tr>
    ${!isWelcome ? `<tr><td style="padding:6px 0;"><strong>Payment ID:</strong></td><td style="font-family:monospace;">${safePaymentId}</td></tr>` : ''}
    <tr><td style="padding:6px 0;"><strong>Date:</strong></td><td>${new Date().toISOString()}</td></tr>
  </table>
</body>
</html>`;
}

export function buildBroadcastHtml(userName, subject, message, emailType) {
  const accentColor = emailType === 'announcement' ? '#06b6d4'
    : emailType === 'promotion' ? '#a78bfa'
    : emailType === 'alert' ? '#f59e0b'
    : '#4ade80';

  const badgeText = emailType === 'announcement' ? 'Announcement'
    : emailType === 'promotion' ? 'Special Offer'
    : emailType === 'alert' ? 'Important Alert'
    : 'Platform Update';

  const safeName = escapeHtml(userName);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br>');

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0; padding:0; background:#0f172a; font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:600px; margin:0 auto; padding:40px 20px;">
    <div style="text-align:center; margin-bottom:32px;">
      <h1 style="color:${accentColor}; font-size:28px; margin:0; letter-spacing:-1px;">dsaflow.app</h1>
      <p style="color:#475569; font-size:13px; margin:4px 0 0;">FAANG Placement Prep</p>
    </div>
    <div style="background:#1e293b; border-radius:16px; padding:40px; border:1px solid #334155;">
      <div style="text-align:center; margin-bottom:24px;">
        <span style="background:rgba(0,0,0,0.3); color:${accentColor}; padding:8px 20px; border-radius:999px; font-size:13px; font-weight:600; border:1px solid ${accentColor}33;">${badgeText}</span>
      </div>
      <h2 style="color:#f1f5f9; font-size:20px; margin:0 0 8px;">Hi ${safeName}!</h2>
      <h3 style="color:${accentColor}; font-size:22px; margin:0 0 24px;">${safeSubject}</h3>
      <div style="height:1px; background:#334155; margin:24px 0;"></div>
      <div style="color:#cbd5e1; font-size:15px; line-height:1.8;">${safeMessage}</div>
      <div style="text-align:center; margin-top:32px;">
        <a href="${PUBLIC_APP_URL}" style="display:inline-block; background:${accentColor}; color:#0f172a; font-weight:700; font-size:15px; padding:14px 40px; border-radius:8px; text-decoration:none;">Open dsaflow.app →</a>
      </div>
    </div>
    <div style="text-align:center; margin-top:32px;">
      <p style="color:#475569; font-size:12px; margin:0;">© 2026 dsaflow.app · All rights reserved</p>
    </div>
  </div>
</body>
</html>`;
}

export async function sendTransactionalMemberEmail({ email, name, whatsapp, paymentId, type }) {
  if (!process.env.RESEND_API_KEY) {
    console.warn('[email] RESEND_API_KEY not configured — skipping transactional email send.');
    return { skipped: true };
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
  const isWelcome = type === 'welcome';

  const memberSubject = isWelcome
    ? 'Welcome to dsaflow.app — Your DSA Journey Begins!'
    : 'dsaflow.app Premium Activated — You Are In!';
  const memberHtml = isWelcome
    ? buildWelcomeEmailHtml({ name, email, whatsapp })
    : buildPremiumEmailHtml({ name, whatsapp, paymentId });

  const { error: memberErr } = await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: memberSubject,
    html: memberHtml,
  });
  if (memberErr) {
    throw new Error(`Member email failed: ${memberErr.message || JSON.stringify(memberErr)}`);
  }

  const { error: adminErr } = await resend.emails.send({
    from: FROM_EMAIL,
    to: ADMIN_EMAIL,
    subject: isWelcome ? `New User Registered: ${name}` : `New Premium Upgrade: ${name}`,
    html: buildAdminNotificationHtml({ isWelcome, name, email, whatsapp, paymentId }),
  });
  if (adminErr) {
    console.warn('[email] Admin notification failed:', adminErr);
  }
  return { sent: true };
}
