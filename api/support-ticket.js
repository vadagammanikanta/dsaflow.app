import { MAX_SUPPORT_MESSAGE_LENGTH, MAX_SUPPORT_SUBJECT_LENGTH } from '../shared/constants.js';
import { isValidEmail } from '../shared/validation.js';
import { optionalAuth } from './_lib/auth.js';
import { getAdminDb, hasServiceAccount } from './_lib/firebase.js';
import { ensureObjectBody, getClientIp, handlePreflight } from './_lib/http.js';
import { applyRateLimitHeaders, checkRateLimit } from './_lib/rateLimit.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res, ['POST'])) return;

  const user = await optionalAuth(req);
  const ip = getClientIp(req);
  const limit = await checkRateLimit({
    namespace: 'support_ticket',
    key: user ? `uid:${user.uid}` : `ip:${ip}`,
    maxRequests: 5,
    windowMs: 60 * 60 * 1000,
  });
  applyRateLimitHeaders(res, limit);
  if (!limit.allowed) {
    return res.status(429).json({ error: 'Too many support requests. Please wait before submitting another ticket.' });
  }

  const body = ensureObjectBody(req);
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (!subject || !message) {
    return res.status(400).json({ error: 'Subject and message are required.' });
  }
  if (subject.length > MAX_SUPPORT_SUBJECT_LENGTH || message.length > MAX_SUPPORT_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: `Subject must be <= ${MAX_SUPPORT_SUBJECT_LENGTH} chars and message <= ${MAX_SUPPORT_MESSAGE_LENGTH} chars.`,
    });
  }
  if (!hasServiceAccount()) {
    return res.status(503).json({ error: 'Support backend is not configured.' });
  }

  // Derive authoritative identity from the verified token whenever available.
  const providedEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const email = user?.email || (isValidEmail(providedEmail) ? providedEmail : 'no-email@dsaflow.app');
  const name = (user?.name || (typeof body.name === 'string' ? body.name.trim() : '') || 'Anonymous User').slice(0, 100);
  const userId = user?.uid || 'anonymous';

  try {
    const db = getAdminDb();
    const docRef = await db.collection('support_tickets').add({
      name,
      email,
      userId,
      identityVerified: Boolean(user),
      subject,
      message,
      createdAt: Date.now(),
      status: 'pending',
    });
    return res.status(200).json({ success: true, id: docRef.id });
  } catch (err) {
    console.error('[support-ticket] Error:', err.message);
    return res.status(500).json({ error: 'Failed to submit support ticket.' });
  }
}
