import { TRIAL_DURATION_MS } from '../shared/constants.js';
import { isValidEmail, isValidOtp, isValidPhone, normalizeEmail, normalizePhone } from '../shared/validation.js';
import { sendTransactionalMemberEmail } from './_lib/email.js';
import { getAdminAuth, getAdminDb } from './_lib/firebase.js';
import { ensureObjectBody, getClientIp, handlePreflight } from './_lib/http.js';
import { consumeOtpAtomically } from './_lib/otp.js';
import { applyRateLimitHeaders, checkRateLimit } from './_lib/rateLimit.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res, ['POST'])) return;

  const body = ensureObjectBody(req);
  const email = normalizeEmail(body.email);
  const otp = typeof body.otp === 'string' ? body.otp.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : '';
  const phone = normalizePhone(body.phone || '');

  if (!isValidEmail(email) || !isValidOtp(otp) || password.length < 6) {
    return res.status(400).json({ error: 'Valid email, 6-digit OTP, and password (min 6 chars) are required.' });
  }
  if (!name) {
    return res.status(400).json({ error: 'Full name is required.' });
  }
  if (body.phone && !isValidPhone(phone)) {
    return res.status(400).json({ error: 'Enter a valid WhatsApp number (10–15 digits).' });
  }

  const ipLimit = await checkRateLimit({
    namespace: 'otp_verify_signup',
    key: `${getClientIp(req)}:${email}`,
    maxRequests: 10,
    windowMs: 15 * 60 * 1000,
  });
  applyRateLimitHeaders(res, ipLimit);
  if (!ipLimit.allowed) {
    return res.status(429).json({ error: 'Too many verification attempts. Please try again later.' });
  }

  try {
    const db = getAdminDb();
    const auth = getAdminAuth();

    const otpCheck = await consumeOtpAtomically(db, { email, otp, purpose: 'signup' });
    if (!otpCheck.ok) {
      return res.status(400).json({ error: otpCheck.error });
    }

    try {
      await auth.getUserByEmail(email);
      return res.status(409).json({ error: 'An account with this email already exists. Please Sign In.' });
    } catch (e) {
      if (e.code !== 'auth/user-not-found') throw e;
    }

    const now = Date.now();
    const userRecord = await auth.createUser({
      email,
      password,
      displayName: name,
      emailVerified: true,
    });

    await db.collection('users').doc(userRecord.uid).set({
      uid: userRecord.uid,
      name,
      email,
      whatsapp: phone,
      signupDate: now,
      trialExpiry: now + TRIAL_DURATION_MS,
      isPaid: false,
      paymentId: null,
      paymentDate: null,
      createdAt: new Date(now).toISOString(),
    });

    // Send welcome email server-side (no unauthenticated client email call needed)
    sendTransactionalMemberEmail({ email, name, whatsapp: phone, type: 'welcome' })
      .catch(err => console.warn('[verify-otp-signup] Welcome email warning:', err.message));

    const customToken = await auth.createCustomToken(userRecord.uid);
    return res.status(200).json({ success: true, token: customToken });
  } catch (err) {
    console.error('[verify-otp-signup] Error:', err.message);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
