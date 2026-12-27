import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const API_DIR = path.resolve(process.cwd(), 'api');

function loadLocalServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) return;
  try {
    const saPath = path.resolve(process.cwd(), 'service-account.json');
    if (fs.existsSync(saPath)) {
      process.env.FIREBASE_SERVICE_ACCOUNT = fs.readFileSync(saPath, 'utf8');
    }
  } catch (err) {
    console.warn('[Local API Runner] Failed to load service-account.json:', err.message);
  }
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

// Single-source-of-truth local API middleware: dispatches EVERY /api/* request
// directly to the exact same serverless handler file used in production on Vercel.
function localApiPlugin() {
  return {
    name: 'local-api-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) {
          return next();
        }

        const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        const apiName = urlObj.pathname.replace(/^\/api\//, '').replace(/\/+$/, '');

        // Block path traversal and private helper modules under api/_lib/
        if (!apiName || !/^[a-zA-Z0-9-]+$/.test(apiName)) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'API endpoint not found.' }));
        }

        const absolutePath = path.resolve(API_DIR, `${apiName}.js`);
        if (!absolutePath.startsWith(API_DIR + path.sep) || !fs.existsSync(absolutePath)) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: `API endpoint /api/${apiName} not found.` }));
        }

        try {
          loadLocalServiceAccount();
          const rawBody = await readRequestBody(req);
          let parsedBody = {};
          if (rawBody) {
            try {
              parsedBody = JSON.parse(rawBody);
            } catch {
              parsedBody = rawBody;
            }
          }

          const decoratedReq = Object.assign(req, {
            rawBody,
            body: parsedBody,
            query: Object.fromEntries(urlObj.searchParams),
          });

          const decoratedRes = Object.assign(res, {
            status(code) {
              res.statusCode = code;
              return decoratedRes;
            },
            json(data) {
              if (!res.headersSent) {
                res.writeHead(res.statusCode || 200, { 'Content-Type': 'application/json' });
              }
              res.end(JSON.stringify(data));
              return decoratedRes;
            },
          });

          const fileUrl = `${pathToFileURL(absolutePath).href}?t=${Date.now()}`;
          const mod = await import(fileUrl);
          if (typeof mod.default !== 'function') {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: `API handler ${apiName} does not export a default function.` }));
          }

          await mod.default(decoratedReq, decoratedRes);
        } catch (err) {
          console.error(`[Local API Runner] Error running ${apiName} (${absolutePath}):`, err);
          if (!res.headersSent) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: `Failed to run local API handler: ${err.message}` }));
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    localApiPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png'],
      manifest: {
        name: 'dsaflow',
        short_name: 'dsaflow',
        description: 'Master DSA visually.',
        theme_color: '#1E1E2E',
        background_color: '#1E1E2E',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
});
