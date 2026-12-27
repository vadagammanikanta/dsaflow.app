import { isValidEmail, isValidOtp, normalizeEmail } from '../shared/validation.js';
import { getAdminAuth, getAdminDb } from './_lib/firebase.js';
import { ensureObjectBody, getClientIp, handlePreflight } from './_lib/http.js';
import { consumeOtpAtomically } from './_lib/otp.js';
import { applyRateLimitHeaders, checkRateLimit } from './_lib/rateLimit.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res, ['POST'])) return;

  const body = ensureObjectBody(req);
  const email = normalizeEmail(body.email);
  const otp = typeof body.otp === 'string' ? body.otp.trim() : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

  if (!isValidEmail(email) || !isValidOtp(otp) || newPassword.length < 6) {
    return res.status(400).json({ error: 'Valid email, 6-digit OTP, and new password (min 6 chars) are required.' });
  }

  const ipLimit = await checkRateLimit({
    namespace: 'otp_verify_reset',
    key: `${getClientIp(req)}:${email}`,
    maxRequests: 10,
    windowMs: 15 * 60 * 1000,
  });
  applyRateLimitHeaders(res, ipLimit);
  if (!ipLimit.allowed) {
    return res.status(429).json({ error: 'Too many password reset attempts. Please try again later.' });
  }

  try {
    const db = getAdminDb();
    const auth = getAdminAuth();

    const otpCheck = await consumeOtpAtomically(db, { email, otp, purpose: 'password_reset' });
    if (!otpCheck.ok) {
      return res.status(400).json({ error: otpCheck.error });
    }

    let userRecord;
    try {
      userRecord = await auth.getUserByEmail(email);
    } catch (e) {
      if (e.code === 'auth/user-not-found') {
        return res.status(400).json({ error: 'No account found with this email.' });
      }
      throw e;
    }

    await auth.updateUser(userRecord.uid, { password: newPassword });
    const customToken = await auth.createCustomToken(userRecord.uid);

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
      token: customToken,
    });
  } catch (err) {
    console.error('[reset-password-otp] Error:', err.message);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
