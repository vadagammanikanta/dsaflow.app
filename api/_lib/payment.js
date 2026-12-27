import crypto from 'node:crypto';
import { PLAN_AMOUNT_PAISE, PLAN_CURRENCY } from '../../shared/constants.js';
import { safeTimingEqual } from './http.js';

function cleanEnv(value) {
  return String(value || '').trim().replace(/^['"]|['"]$/g, '').trim();
}

export function getRazorpayConfig() {
  const keyId = cleanEnv(process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID);
  const keySecret = cleanEnv(process.env.RAZORPAY_KEY_SECRET);
  const webhookSecret = cleanEnv(process.env.RAZORPAY_WEBHOOK_SECRET);
  return { keyId, keySecret, webhookSecret };
}

function razorpayAuthHeader(keyId, keySecret) {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
}

/**
 * Pure HMAC-SHA256 verification for Razorpay checkout signature.
 * Expected payload format per Razorpay docs: `${orderId}|${paymentId}`
 */
export function verifyRazorpayPaymentSignature({ orderId, paymentId, signature, secret }) {
  if (!orderId || !paymentId || !signature || !secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return safeTimingEqual(expected, String(signature).trim());
}

/**
 * Pure HMAC-SHA256 verification for Razorpay webhooks against raw request body.
 */
export function verifyRazorpayWebhookSignature({ rawBody, signature, secret }) {
  if (!rawBody || !signature || !secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');
  return safeTimingEqual(expected, String(signature).trim());
}

export async function createRazorpayOrder({ uid, email, receipt }) {
  const { keyId, keySecret } = getRazorpayConfig();
  if (!keyId || !keySecret) {
    throw new Error('Razorpay server credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured.');
  }
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: razorpayAuthHeader(keyId, keySecret),
    },
    body: JSON.stringify({
      amount: PLAN_AMOUNT_PAISE,
      currency: PLAN_CURRENCY,
      receipt: receipt || `dsaflow_${uid.slice(0, 12)}_${Date.now()}`,
      notes: { uid, email: email || '', plan: 'lifetime_premium' },
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Razorpay order creation failed (${response.status}): ${text}`);
  }

  const order = await response.json();
  return { order, keyId };
}

export async function fetchRazorpayPayment(paymentId) {
  const { keyId, keySecret } = getRazorpayConfig();
  if (!keyId || !keySecret) {
    throw new Error('Razorpay server credentials are not configured.');
  }
  const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    method: 'GET',
    headers: {
      Authorization: razorpayAuthHeader(keyId, keySecret),
    },
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to fetch payment from Razorpay (${response.status}): ${text}`);
  }
  return response.json();
}
