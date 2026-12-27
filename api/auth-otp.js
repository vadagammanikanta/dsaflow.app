import sendOtp from './_lib/handlers/send-otp.js';
import verifyOtpSignup from './_lib/handlers/verify-otp-signup.js';
import resetPasswordOtp from './_lib/handlers/reset-password-otp.js';

const ROUTES = Object.freeze({
  'send-otp': sendOtp,
  'verify-otp-signup': verifyOtpSignup,
  'reset-password-otp': resetPasswordOtp,
});

function resolveRoute(req) {
  if (req.query?.route && ROUTES[req.query.route]) return req.query.route;
  const rawPath = String(req.url || '').split('?')[0].replace(/^\/api\//, '').replace(/\/+$/, '');
  return ROUTES[rawPath] ? rawPath : '';
}

export default async function handler(req, res) {
  const route = resolveRoute(req);
  const target = ROUTES[route];
  if (!target) {
    return res.status(404).json({ error: 'Auth OTP endpoint not found.' });
  }
  return target(req, res);
}
