import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateOtp,
  buildOtpRecord,
  verifyOtpHash,
  otpDocId,
} from '../../api/_lib/otp.js';
import {
  getRazorpayConfig,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from '../../api/_lib/payment.js';
import crypto from 'node:crypto';

describe('OTP security utilities', () => {
  it('generates 6-digit numeric OTPs', () => {
    for (let i = 0; i < 20; i++) {
      const otp = generateOtp();
      assert.match(otp, /^\d{6}$/);
    }
  });

  it('hashes OTPs with salt and enforces purpose binding', () => {
    const email = 'student@example.com';
    const otp = '482913';
    const record = buildOtpRecord({ email, otp, purpose: 'signup', now: 1000 });

    assert.equal('otp' in record, false, 'Plaintext OTP must never be stored');
    assert.equal(verifyOtpHash(otp, record, email, 'signup'), true);
    assert.equal(verifyOtpHash('000000', record, email, 'signup'), false);
    assert.equal(verifyOtpHash(otp, record, email, 'password_reset'), false);
    assert.equal(verifyOtpHash(otp, record, 'other@example.com', 'signup'), false);
    assert.notEqual(otpDocId(email, 'signup'), otpDocId(email, 'password_reset'));
  });
});

describe('Razorpay HMAC-SHA256 verification', () => {
  const secret = 'test_webhook_and_key_secret_123';

  it('accepts valid checkout payment signatures and rejects tampering', () => {
    const orderId = 'order_Test123';
    const paymentId = 'pay_Test456';
    const validSig = crypto
      .createHmac('sha256', secret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    assert.equal(verifyRazorpayPaymentSignature({ orderId, paymentId, signature: validSig, secret }), true);
    assert.equal(verifyRazorpayPaymentSignature({ orderId: 'order_Other', paymentId, signature: validSig, secret }), false);
    assert.equal(verifyRazorpayPaymentSignature({ orderId, paymentId: 'pay_Fake', signature: validSig, secret }), false);
    assert.equal(verifyRazorpayPaymentSignature({ orderId, paymentId, signature: 'deadbeef', secret }), false);
  });

  it('verifies webhook signatures against raw JSON payload', () => {
    const rawBody = JSON.stringify({ event: 'payment.captured', payload: {} });
    const sig = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

    assert.equal(verifyRazorpayWebhookSignature({ rawBody, signature: sig, secret }), true);
    assert.equal(verifyRazorpayWebhookSignature({ rawBody: rawBody + ' ', signature: sig, secret }), false);
  });

  it('trims accidental whitespace and surrounding quotes from Razorpay env vars', () => {
    const prevId = process.env.RAZORPAY_KEY_ID;
    const prevSecret = process.env.RAZORPAY_KEY_SECRET;
    process.env.RAZORPAY_KEY_ID = '  "rzp_test_abc123" \n';
    process.env.RAZORPAY_KEY_SECRET = " 'secret_xyz' ";
    try {
      const cfg = getRazorpayConfig();
      assert.equal(cfg.keyId, 'rzp_test_abc123');
      assert.equal(cfg.keySecret, 'secret_xyz');
    } finally {
      if (prevId === undefined) delete process.env.RAZORPAY_KEY_ID;
      else process.env.RAZORPAY_KEY_ID = prevId;
      if (prevSecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
      else process.env.RAZORPAY_KEY_SECRET = prevSecret;
    }
  });
});
