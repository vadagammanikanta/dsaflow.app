import adminStats from './_lib/handlers/admin-stats.js';
import adminAction from './_lib/handlers/admin-action.js';
import sendBulkEmails from './_lib/handlers/send-bulk-emails.js';

const ROUTES = Object.freeze({
  'admin-stats': adminStats,
  'admin-action': adminAction,
  'send-bulk-emails': sendBulkEmails,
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
    return res.status(404).json({ error: 'Admin endpoint not found.' });
  }
  return target(req, res);
}
