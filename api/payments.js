import createOrder from './_lib/handlers/create-order.js';
import verifyPayment from './_lib/handlers/verify-payment.js';

const ROUTES = Object.freeze({
  'create-order': createOrder,
  'verify-payment': verifyPayment,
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
    return res.status(404).json({ error: 'Payment endpoint not found.' });
  }
  return target(req, res);
}
