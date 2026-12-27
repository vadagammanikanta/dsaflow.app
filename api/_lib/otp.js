import crypto from 'node:crypto';
import { OTP_MAX_ATTEMPTS, OTP_TTL_MS } from '../../shared/constants.js';
import { safeTimingEqual } from './http.js';

/**
 * Cryptographically secure 6-digit numeric OTP using crypto.randomInt.
 */
export function generateOtp() {
  return String(crypto.randomInt(100000, 1_000_000));
}

/**
 * Generate random salt for per-OTP HMAC hashing.
 */
export function generateOtpSalt() {
  return crypto.randomBytes(16).toString('hex');
}

function getOtpPepper() {
  return process.env.OTP_SECRET || process.env.ADMIN_SECRET || 'dsaflow-otp-domain-separator-v1';
}

/**
 * Derive purpose-bound HMAC-SHA256 hash of an OTP.
 */
export function hashOtp(otp, salt, email, purpose) {
  const material = `${purpose}:${email.toLowerCase()}:${otp}`;
  return crypto
    .createHmac('sha256', `${getOtpPepper()}:${salt}`)
    .update(material)
    .digest('hex');
}

export function verifyOtpHash(otp, record, email, purpose) {
  if (!record || !record.otpHash || !record.salt) return false;
  if (record.purpose !== purpose) return false;
  const candidate = hashOtp(String(otp).trim(), record.salt, email, purpose);
  return safeTimingEqual(candidate, record.otpHash);
}

/**
 * Purpose-scoped Firestore document ID so signup and password reset OTPs never collide.
 */
export function otpDocId(email, purpose) {
  const hash = crypto.createHash('sha256').update(`${purpose}:${email.toLowerCase()}`).digest('hex');
  return `${purpose}_${hash.slice(0, 32)}`;
}

export function buildOtpRecord({ email, otp, purpose, now = Date.now() }) {
  const salt = generateOtpSalt();
  return {
    email: email.toLowerCase(),
    purpose,
    salt,
    otpHash: hashOtp(otp, salt, email, purpose),
    attempts: 0,
    maxAttempts: OTP_MAX_ATTEMPTS,
    consumed: false,
    createdAt: now,
    expiresAt: now + OTP_TTL_MS,
  };
}

/**
 * Atomically verify and consume an OTP record inside a Firestore transaction.
 * Increments attempt counter on mismatch, rejects expired/consumed/wrong-purpose OTPs.
 */
export async function consumeOtpAtomically(db, { email, otp, purpose, now = Date.now() }) {
  const docRef = db.collection('otps').doc(otpDocId(email, purpose));

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(docRef);
    if (!snap.exists) {
      return { ok: false, error: 'No verification code found. Please request a new one.' };
    }
    const data = snap.data();

    if (data.consumed) {
      return { ok: false, error: 'This verification code has already been used. Please request a new one.' };
    }
    if (data.purpose !== purpose) {
      return { ok: false, error: 'Verification code is not valid for this action.' };
    }
    if (now > data.expiresAt) {
      tx.delete(docRef);
      return { ok: false, error: 'Verification code has expired. Please request a new one.' };
    }
    const maxAttempts = data.maxAttempts || OTP_MAX_ATTEMPTS;
    const attempts = data.attempts || 0;
    if (attempts >= maxAttempts) {
      tx.delete(docRef);
      return { ok: false, error: 'Too many invalid attempts. Please request a new verification code.' };
    }

    const isValid = verifyOtpHash(otp, data, email, purpose);
    if (!isValid) {
      const nextAttempts = attempts + 1;
      if (nextAttempts >= maxAttempts) {
        tx.delete(docRef);
        return { ok: false, error: 'Too many invalid attempts. Please request a new verification code.' };
      }
      tx.update(docRef, { attempts: nextAttempts, lastAttemptAt: now });
      return {
        ok: false,
        error: `Invalid verification code. ${maxAttempts - nextAttempts} attempt(s) remaining.`,
      };
    }

    // Atomic single-use consumption
    tx.delete(docRef);
    return { ok: true };
  });
}
