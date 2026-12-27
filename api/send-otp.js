import { Resend } from 'resend';
import { FROM_EMAIL } from '../shared/constants.js';
import { isValidEmail, isValidOtpPurpose, normalizeEmail } from '../shared/validation.js';
import { getAdminDb } from './_lib/firebase.js';
import { ensureObjectBody, getClientIp, handlePreflight, isProduction } from './_lib/http.js';
import { buildOtpRecord, generateOtp, otpDocId } from './_lib/otp.js';
import { applyRateLimitHeaders, checkRateLimit } from './_lib/rateLimit.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res, ['POST'])) return;

  const body = ensureObjectBody(req);
  const email = normalizeEmail(body.email);
  const purpose = body.purpose;

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }
  if (!isValidOtpPurpose(purpose)) {
    return res.status(400).json({ error: 'A valid OTP purpose ("signup" or "password_reset") is required.' });
  }

  const ip = getClientIp(req);
  const ipLimit = await checkRateLimit({
    namespace: 'otp_send_ip',
    key: ip,
    maxRequests: 10,
    windowMs: 15 * 60 * 1000,
  });
  applyRateLimitHeaders(res, ipLimit);
  if (!ipLimit.allowed) {
    return res.status(429).json({ error: 'Too many OTP requests from this IP. Please try again later.' });
  }

  const emailLimit = await checkRateLimit({
    namespace: 'otp_send_email',
    key: `${purpose}:${email}`,
    maxRequests: 3,
    windowMs: 10 * 60 * 1000,
  });
  if (!emailLimit.allowed) {
    return res.status(429).json({ error: 'Too many OTP requests for this email. Please wait before trying again.' });
  }

  // Fail closed when email provider is unavailable in production.
  const allowDevOtp = !isProduction() && process.env.ALLOW_DEV_OTP === 'true';
  if (!process.env.RESEND_API_KEY && !allowDevOtp) {
    console.error('[send-otp] RESEND_API_KEY missing and ALLOW_DEV_OTP is not enabled.');
    return res.status(503).json({ error: 'Verification email service is temporarily unavailable.' });
  }

  try {
    const db = getAdminDb();
    const otp = generateOtp();
    const record = buildOtpRecord({ email, otp, purpose });

    await db.collection('otps').doc(otpDocId(email, purpose)).set(record);

    if (!process.env.RESEND_API_KEY && allowDevOtp) {
      console.info(`[send-otp][DEV ONLY] Simulated ${purpose} OTP for ${email}: ${otp}`);
      return res.status(200).json({
        success: true,
        message: 'OTP generated (development mode only).',
      });
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const subject = purpose === 'password_reset'
      ? 'Your dsaflow.app Password Reset Code'
      : 'Your dsaflow.app Verification Code';
    const heading = purpose === 'password_reset'
      ? 'Password Reset Verification'
      : 'Account Verification';

    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 500px; margin: 0 auto; background: #0f172a; color: #f8fafc; border-radius: 10px;">
          <h2 style="color: #06b6d4; text-align: center;">${heading}</h2>
          <p>Hello,</p>
          <p>Your one-time verification code is:</p>
          <div style="background: #1e293b; padding: 15px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 4px; border-radius: 8px; margin: 20px 0; color: #a78bfa;">
            ${otp}
          </div>
          <p style="font-size: 13px; color: #94a3b8;">This code expires in 10 minutes. If you did not request this, please ignore this email.</p>
        </div>
      `,
    });

    if (error) {
      console.error('[send-otp] Resend error:', error);
      // Roll back stored OTP since email delivery failed.
      await db.collection('otps').doc(otpDocId(email, purpose)).delete().catch(() => {});
      return res.status(502).json({ error: 'Failed to send verification code email. Please try again later.' });
    }

    return res.status(200).json({ success: true, message: 'Verification code sent successfully.' });
  } catch (err) {
    console.error('[send-otp] Server error:', err.message);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
