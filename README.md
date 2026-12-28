<div align="center">

<img src="public/favicon.svg" alt="dsaflow.app logo" width="88" height="88" />

# dsaflow.app

### Every coder starts stuck. Not every coder stays there.

A free, open-access **Visual Data Structures & Algorithms** learning workspace built to take students from zero guesswork to pattern-level confidence.

[![Live App](https://img.shields.io/badge/Live-www.dsaflow.app-e09a3c?style=for-the-badge)](https://www.dsaflow.app)
[![Access](https://img.shields.io/badge/Tier-Free%20Open%20Access-4dbb8a?style=for-the-badge)](https://www.dsaflow.app)
[![Stack](https://img.shields.io/badge/Stack-React%2019%20%E2%80%A2%20Vite%20%E2%80%A2%20Firebase%20%E2%80%A2%20Groq-9a74e8?style=for-the-badge)](#architecture-overview)

[Launch App](https://www.dsaflow.app) · [GitHub Profile](https://github.com/vadagammanikanta) · [LinkedIn](https://www.linkedin.com/in/manikanta-v-s-s-s-b7824731b/) · [Instagram](https://www.instagram.com/dsaflow.app/)

</div>

---

## Why dsaflow.app?

Most learners prepare for DSA the same broken way: bookmark 10 playlists, open 300 problems, get stuck on #4, and quit. **dsaflow.app** combines visual intuition, structured revision, multi-language practice, and non-spoiler AI hints into one focused workspace.

---

## Core Features

### Never Get Lost
- **Focused Dashboard & Daily Mission:** One primary **Continue** action plus a daily mission (1 concept, 3 hinted problems, 1 spaced revision) and distraction-free **Focus Mode**.
- **10-Minute Placement Diagnostic (`/placement`):** Optional 8-question check that picks your starting module and daily study pace.
- **4-Step Progressive Hints (`Stuck?`):** Hand-written offline hints for 30+ core problems in 4 steps — *Nudge → Pattern → Pseudocode → Solution*.

### Make It Stick
- **7-Phase Living Skill Map (`/roadmap`) & 42 Lessons (`/learn`):** Interactive modules across **JavaScript, C++, Java, and Python**, with MIT-licensed `TheAlgorithms/C-Plus-Plus` reference code.
- **26 Coding Patterns (`/patterns`):** 209 curated pattern problems with **Guess the Pattern** blind mode (topic labels hidden).
- **Think Before You Code & Mistake Journal (`/revisions`):** Plain English/Hinglish approach scratchpad + spaced repetition scheduler (`1d → 30d`).
- **Comeback Mode:** Zero broken-streak guilt when returning after days away.

### Practice & Visual Mastery
- **3D Memory Visualizer & Step-Through Traces (`/visualizer`, `/step-through`):** Interactive stack, heap, trees, graphs, and *"Predict the Next Step"* array/pointer/recursion walkthroughs.
- **Coding Arena (`/arena`) & Online IDE (`/ide`):** Multi-language execution (`C++`, `Java`, `Python`, `JS`) via external sandbox, server-side **hidden test judging**, **Break My Code** edge-case counterexamples, and **Ghost Race** personal-best timer.
- **Groq AI Tutor (`/ai`) + BYOK:** 5 modes (*Full Tutor*, *2 AM Intuition*, *Socratic Hints*, *Surgical Bug Diff*, *Mock Interview*) powered by Groq (`openai/gpt-oss-120b` with automatic model fallback) + **Bring Your Own Groq Key** with zero-token verification.
- **Timed Mock Rounds, Speedrun & Complexity Battle:** Explain-your-solution rubric (`/mock-round`), 60-second pattern quiz with X-Ray mode (`/speedrun`), and Brute-to-Best optimization ladders (`/battle`).
- **Profile Studio & Proof Card (`/profile`):** Custom avatar ring, real readiness score (`0–100`), 7-phase mastery bars, Ghost Race personal bests, JSON progress backup, and shareable Proof Card.

---

## Architecture Overview

- **Frontend:** React 19 + Vite 8 (Rolldown vendor chunking) + React Router 7 + Monaco Editor (`src/`)
- **Shared Core:** Feature flags (`FREE_ACCESS_MODE`), pure date/ISO-week helpers, validators, hints, and readiness scoring (`shared/`)
- **Backend APIs:** Consolidated into **10 Vercel Serverless Node.js functions** (`api/`) backed by shared modules (`api/_lib/`):
  - **AI (`/api/ai-chat`):** Groq chat completions with automatic fallback + zero-token `verify_key` BYOK check
  - **Code Sandbox & Judging (`/api/execute`, `/api/judge`):** External sandbox execution, Java compilation-unit import hoisting (`api/_lib/compiler.js`), and server-side hidden tests
  - **Auth & OTP (`/api/auth-otp`):** CSPRNG salted HMAC-SHA256 OTPs with rate limiting and atomic Firestore consumption
  - **Payments (`/api/payments`, `/api/razorpay-webhook`):** Server-created Razorpay orders, HMAC-SHA256 signature verification, and idempotent webhooks (currently bypassed cleanly via `FREE_ACCESS_MODE = true`)
  - **Admin & Support (`/api/admin`, `/api/support-ticket`, `/api/send-email`, `/api/import-problem`):** Authenticated admin stats/actions, bulk mail, and schema-validated problem import
- **Database & Security:** Version-controlled `firestore.rules` (owner-only progress writes, locked privileged fields) and `firestore.indexes.json`
- **Mobile:** Capacitor Android wrapper (`android/`) + PWA (`vite-plugin-pwa`)

---

## Developer Setup

1. Copy `.env.example` to `.env` and populate the required server environment variables:
   - `GROQ_API_KEY` (optional `GROQ_MODEL`)
   - `RESEND_API_KEY` (or `GMAIL_SMTP_USER` / `GMAIL_APP_PASSWORD`)
   - `FIREBASE_SERVICE_ACCOUNT`
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
   - `ADMIN_SECRET`, `OTP_SECRET`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run locally (local `/api/*` middleware executes the exact same handlers as production):
   ```bash
   npm run dev
   ```
4. Verify lint, tests, and production build:
   ```bash
   npm run lint
   npm test
   npm run build
   ```

---

## Founder & Developer

**Vadagam Manikanta (Manikanta V S S S)**
- Live App: [https://www.dsaflow.app](https://www.dsaflow.app)
- GitHub: [https://github.com/vadagammanikanta](https://github.com/vadagammanikanta)
- Repository: [https://github.com/vadagammanikanta/dsaflow.app](https://github.com/vadagammanikanta/dsaflow.app)
- LinkedIn: [https://www.linkedin.com/in/manikanta-v-s-s-s-b7824731b/](https://www.linkedin.com/in/manikanta-v-s-s-s-b7824731b/)
- Instagram: [https://www.instagram.com/dsaflow.app/](https://www.instagram.com/dsaflow.app/)
- Support: `dsaflow@outlook.com`

---

## License

Proprietary © 2026 dsaflow.app — Built by **Vadagam Manikanta (Manikanta V S S S)**.
