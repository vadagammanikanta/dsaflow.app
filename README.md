<div align="center">

<img src="public/favicon.svg" alt="dsaflow.app logo" width="100" height="100" />

# dsaflow.app

### FAANG Placement Prep & Interactive DSA Visualizer Platform

</div>

---

## Architecture Overview

- **Frontend:** React 19 + Vite + React Router + Monaco Editor (`src/`)
- **Shared Core:** Pure constants, date/ISO-week helpers, validators, and public Arena catalog (`shared/`)
- **Backend APIs:** Vercel Serverless Node.js functions (`api/`) backed by shared utilities (`api/_lib/`)
  - **AI Tutor & Complexity Analyzer:** Powered by **Groq** (`llama-3.3-70b-versatile`) via `/api/ai-chat`
  - **Payments:** Server-created Razorpay orders (`/api/create-order`), HMAC-SHA256 verification & reconciliation (`/api/verify-payment`), and idempotent webhooks (`/api/razorpay-webhook`)
  - **OTP & Auth:** CSPRNG hashed purpose-bound OTPs with rate limiting and atomic consumption (`api/send-otp.js`, `api/verify-otp-signup.js`, `api/reset-password-otp.js`)
  - **Arena Judging:** Server-side evaluation including hidden test cases (`/api/judge`) and Java compilation-unit import hoisting (`api/_lib/compiler.js`)
  - **Database Security:** Version-controlled `firestore.rules` and `firestore.indexes.json`
- **Mobile:** Capacitor Android packaging (`android/`)

---

## Developer Setup

1. Copy `.env.example` to `.env` and populate the required server environment variables:
   - `GROQ_API_KEY`
   - `RESEND_API_KEY`
   - `FIREBASE_SERVICE_ACCOUNT`
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
   - `ADMIN_SECRET`, `OTP_SECRET`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run locally (local `/api/*` routes execute the exact same handlers as production):
   ```bash
   npm run dev
   ```
4. Verify tests, lint, and production build:
   ```bash
   npm test
   npm run lint
   npm run build
   ```

---

## License

Proprietary © 2026 dsaflow.app. Built by **V S S S Manikanta** · Support: `dsaflow@outlook.com`.
