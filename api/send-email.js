import { isValidEmail } from '../shared/validation.js';
import { requireAuth } from './_lib/auth.js';
import { sendTransactionalMemberEmail } from './_lib/email.js';
import { getAdminDb } from './_lib/firebase.js';
import { ensureObjectBody, handlePreflight, safeTimingEqual } from './_lib/http.js';
import { checkRateLimit } from './_lib/rateLimit.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res, ['POST'])) return;

  const body = ensureObjectBody(req);
  const type = body.type === 'welcome' ? 'welcome' : 'premium';

  // Allow either server-to-server internal admin key OR authenticated Firebase user
  // (never open relay to arbitrary emails).
  const adminSecret = process.env.ADMIN_SECRET;
  const headerKey = req.headers?.['x-admin-key'] || '';
  const isInternalAdmin = Boolean(adminSecret && headerKey && safeTimingEqual(headerKey, adminSecret));

  let targetEmail;
  let targetName;
  let targetWhatsapp;
  let verifiedPaymentId = null;

  if (isInternalAdmin) {
    targetEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    targetName = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : 'Member';
    targetWhatsapp = typeof body.whatsapp === 'string' ? body.whatsapp.trim().slice(0, 30) : 'N/A';
    verifiedPaymentId = typeof body.paymentId === 'string' ? body.paymentId.trim() : null;
    if (!isValidEmail(targetEmail)) {
      return res.status(400).json({ error: 'Valid recipient email is required.' });
    }
  } else {
    const decoded = await requireAuth(req, res);
    if (!decoded) return;

    const limit = await checkRateLimit({
      namespace: 'send_email',
      key: decoded.uid,
      maxRequests: 3,
      windowMs: 60 * 60 * 1000,
    });
    if (!limit.allowed) {
      return res.status(429).json({ error: 'Email rate limit exceeded. Please try again later.' });
    }

    targetEmail = decoded.email || '';
    if (!isValidEmail(targetEmail)) {
      return res.status(400).json({ error: 'Authenticated account has no valid email address.' });
    }

    const db = getAdminDb();
    const userSnap = await db.collection('users').doc(decoded.uid).get();
    const userData = userSnap.exists ? userSnap.data() : {};
    targetName = userData.name || decoded.name || 'Member';
    targetWhatsapp = userData.whatsapp || 'N/A';

    if (type === 'premium') {
      if (!userData.isPaid || !userData.paymentId) {
        return res.status(403).json({ error: 'Premium confirmation email requires a verified payment.' });
      }
      verifiedPaymentId = userData.paymentId;
    }
  }

  try {
    const result = await sendTransactionalMemberEmail({
      email: targetEmail,
      name: targetName,
      whatsapp: targetWhatsapp,
      paymentId: verifiedPaymentId,
      type,
    });
    return res.status(200).json({ success: true, ...result });
  } catch (e) {
    console.error('[send-email] Error:', e.message);
    return res.status(500).json({ error: 'Email delivery failed.' });
  }
}
