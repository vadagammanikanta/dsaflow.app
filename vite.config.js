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

const CONSOLIDATION_MAP = {
  'admin-stats': { file: 'admin.js', route: 'admin-stats' },
  'admin-action': { file: 'admin.js', route: 'admin-action' },
  'send-bulk-emails': { file: 'admin.js', route: 'send-bulk-emails' },
  'send-otp': { file: 'auth-otp.js', route: 'send-otp' },
  'verify-otp-signup': { file: 'auth-otp.js', route: 'verify-otp-signup' },
  'reset-password-otp': { file: 'auth-otp.js', route: 'reset-password-otp' },
  'create-order': { file: 'payments.js', route: 'create-order' },
  'verify-payment': { file: 'payments.js', route: 'verify-payment' },
};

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

        const mapped = CONSOLIDATION_MAP[apiName];
        const absolutePath = path.resolve(API_DIR, mapped ? mapped.file : `${apiName}.js`);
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

          const query = Object.fromEntries(urlObj.searchParams);
          if (mapped && !query.route) query.route = mapped.route;

          const decoratedReq = Object.assign(req, {
            rawBody,
            body: parsedBody,
            query,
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
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('firebase')) return 'vendor-firebase';
          if (id.includes('@monaco-editor') || id.includes('monaco-editor')) return 'vendor-monaco';
          if (id.includes('react-syntax-highlighter') || id.includes('refractor') || id.includes('prismjs')) return 'vendor-syntax';
          if (id.includes('three')) return 'vendor-three';
          if (id.includes('react-router') || id.includes('react-dom') || id.includes('/react/')) return 'vendor-react';
        },
      },
    },
  },
  plugins: [
    react(),
    localApiPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'og-image.png'],
      manifest: {
        name: 'dsaflow.app — Visual DSA Learning',
        short_name: 'dsaflow.app',
        description: '42 interactive DSA modules, 26 coding patterns, 3D memory visualizer, Arena judging, Groq AI Tutor, spaced revision, and timed mock rounds.',
        theme_color: '#171410',
        background_color: '#171410',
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
