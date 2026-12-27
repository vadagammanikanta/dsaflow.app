// ═══════════════════════════════════════════════════════════════════
//  dsaflow.app — Secure Razorpay Payment Module
//  1. Calls /api/create-order (server defines amount & binds uid)
//  2. Opens Razorpay Checkout with server-generated order_id
//  3. Resolves with { razorpay_order_id, razorpay_payment_id, razorpay_signature }
//  4. Caller MUST submit those fields to /api/verify-payment
// ═══════════════════════════════════════════════════════════════════

// Razorpay Checkout SDK is loaded via index.html and declared in eslint.config.js.

import { apiJson } from '../../src/services/apiClient.js';

const DESCRIPTION = 'Unlock unlimited DSA learning, visualizations & placement prep';

/**
 * Initiates a server-backed Razorpay Checkout order.
 * @param {Object} user - { name, email, whatsapp, uid }
 * @returns {Promise<{ razorpay_order_id: string, razorpay_payment_id: string, razorpay_signature: string }>}
 */
export async function openRazorpayCheckout(user) {
  if (typeof Razorpay === 'undefined') {
    throw new Error('Razorpay SDK not loaded. Check your internet connection.');
  }

  // Step 1: Create authoritative order on the backend
  const orderData = await apiJson('/api/create-order', { method: 'POST' });
  const { orderId, amount, currency, keyId } = orderData;

  if (!orderId || !keyId) {
    throw new Error('Failed to initialize a valid payment order.');
  }

  // Step 2: Open Razorpay Checkout bound to the server order
  return new Promise((resolve, reject) => {
    const options = {
      key: keyId,
      order_id: orderId,
      amount,
      currency,
      name: 'dsaflow.app',
      description: DESCRIPTION,
      prefill: {
        name: user?.name || '',
        email: user?.email || '',
        contact: user?.whatsapp || '',
      },
      notes: {
        userId: user?.uid || '',
      },
      theme: {
        color: '#7c4dff',
      },
      handler: function (response) {
        if (!response?.razorpay_order_id || !response?.razorpay_payment_id || !response?.razorpay_signature) {
          reject(new Error('Incomplete payment confirmation received from Razorpay.'));
          return;
        }
        resolve({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        });
      },
      modal: {
        ondismiss: function () {
          reject(new Error('Payment cancelled.'));
        },
      },
    };

    try {
      const rzp = new Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        reject(new Error(resp?.error?.description || 'Payment failed.'));
      });
      rzp.open();
    } catch (e) {
      reject(e);
    }
  });
}

/**
 * Verifies a Razorpay Checkout response server-side and unlocks entitlement via Admin SDK.
 */
export async function verifyPaymentOnServer(checkoutResponse) {
  return apiJson('/api/verify-payment', {
    method: 'POST',
    body: JSON.stringify(checkoutResponse),
  });
}
