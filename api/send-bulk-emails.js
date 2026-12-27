import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { ADMIN_EMAIL, FROM_EMAIL } from '../shared/constants.js';
import { buildBroadcastHtml } from './_lib/email.js';
import { getAdminDb, hasServiceAccount } from './_lib/firebase.js';
import { ensureObjectBody, handlePreflight, verifyAdminRequest } from './_lib/http.js';

const DOMAIN_ERROR_HINT = 'RESEND_DOMAIN_NOT_VERIFIED';
const BATCH_SIZE = 5;

export default async function handler(req, res) {
  if (handlePreflight(req, res, ['POST'])) return;

  const authCheck = verifyAdminRequest(req);
  if (!authCheck.authorized) {
    return res.status(authCheck.status).json({ error: authCheck.error });
  }

  const body = ensureObjectBody(req);
  const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 200) : '';
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 10_000) : '';
  const emailType = ['update', 'announcement', 'promotion', 'alert'].includes(body.emailType)
    ? body.emailType
    : 'update';
  const target = ['all', 'premium', 'free'].includes(body.target) ? body.target : 'all';
  const testMode = Boolean(body.test_mode);

  if (!subject || !message) {
    return res.status(400).json({ error: 'Missing subject or message.' });
  }
  if (!process.env.RESEND_API_KEY) {
    return res.status(503).json({ error: 'RESEND_API_KEY environment variable is not set.' });
  }
  if (!hasServiceAccount()) {
    return res.status(503).json({ error: 'FIREBASE_SERVICE_ACCOUNT environment variable is not set.' });
  }

  try {
    const db = getAdminDb();
    let query = db.collection('users').select('name', 'email', 'isPaid');
    if (target === 'premium') query = query.where('isPaid', '==', true);
    if (target === 'free') query = query.where('isPaid', '==', false);

    const snapshot = await query.get();
    const users = snapshot.docs
      .map(doc => {
        const d = doc.data();
        return { name: d.name || 'Student', email: d.email || '' };
      })
      .filter(u => u.email);

    const resend = new Resend(process.env.RESEND_API_KEY);

    if (testMode) {
      const html = buildBroadcastHtml('Admin', subject, message, emailType);
      const { error } = await resend.emails.send({
        from: FROM_EMAIL,
        to: ADMIN_EMAIL,
        subject: `[TEST PREVIEW] ${subject}`,
        html,
      });
      if (error) {
        return res.status(502).json({ error: error.message || 'Test email failed.' });
      }
      return res.status(200).json({
        success: true,
        test_mode: true,
        sentCount: 1,
        totalUsers: users.length,
        message: `Test email sent to ${ADMIN_EMAIL}.`,
      });
    }

    if (users.length === 0) {
      return res.status(200).json({ success: true, sentCount: 0, totalUsers: 0, message: `No ${target} users to email.` });
    }

    const gmailUser = process.env.GMAIL_SMTP_USER || process.env.EMAIL_USER || 'noreply.dsaflow@gmail.com';
    const gmailPass = process.env.GMAIL_APP_PASSWORD || process.env.EMAIL_PASS || '';

    let transporter = null;
    if (gmailPass) {
      transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });
    }

    let successCount = 0;
    const failures = [];
    let domainVerificationError = false;

    // Bounded-concurrency batches to avoid timeouts while respecting provider limits.
    for (let i = 0; i < users.length; i += BATCH_SIZE) {
      const batch = users.slice(i, i + BATCH_SIZE);
      const settled = await Promise.allSettled(
        batch.map(async (user) => {
          const html = buildBroadcastHtml(user.name, subject, message, emailType);
          const { error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: user.email,
            subject,
            html,
          });
          if (!error) return { ok: true };

          const msg = error.message || JSON.stringify(error);
          const isQuotaOrDomain = /rate limit|429|verify a domain|testing emails|your own email/i.test(msg);
          if (isQuotaOrDomain && transporter) {
            await transporter.sendMail({
              from: `"dsaflow.app" <${gmailUser}>`,
              to: user.email,
              subject,
              html,
            });
            return { ok: true };
          }
          if (isQuotaOrDomain && !transporter) {
            domainVerificationError = true;
          }
          throw new Error(msg);
        })
      );

      settled.forEach((result, idx) => {
        if (result.status === 'fulfilled') {
          successCount++;
        } else {
          failures.push({ email: batch[idx].email, error: result.reason?.message || 'Send failed' });
        }
      });
    }

    await db.collection('admin_audit_logs').add({
      action: 'BROADCAST_EMAIL',
      target,
      emailType,
      subject,
      totalUsers: users.length,
      sentCount: successCount,
      failureCount: failures.length,
      createdAt: Date.now(),
    }).catch(() => {});

    return res.status(200).json({
      success: successCount > 0,
      totalUsers: users.length,
      sentCount: successCount,
      failures,
      domainError: domainVerificationError && !gmailPass ? DOMAIN_ERROR_HINT : null,
    });
  } catch (err) {
    console.error('[send-bulk-emails] Error:', err.message);
    return res.status(500).json({ error: `Internal error: ${err.message}` });
  }
}
