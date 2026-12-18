# Memory App — Full Repository & Auth Test Report

**Latest Run:** 2026-12-18 18:29 IST
**Report Path:** `evals/reports/TEST_REPORT.md`
**Targets Tested:**
- Reorganized repository & pipeline scaffold (`c:\Users\dhana\Desktop\Negotiated_AI-main`)
- Frontend files (`Negotiated_AI-main/`, local static preview & `https://memoryai-negotiatedai-main.vercel.app/`)

> **Rule Followed:** No failing or blocked test assertions were modified, relaxed, or removed. Every failure and blocker from the latest run is recorded verbatim below.

---

## 1. Summary

| Suite | Result | Notes |
| --- | --- | --- |
| Suite A — JS Syntax, JSON & ES Module Parse | **PASS (6/6)** | `sw.js`, `app.js`, `manifest.json`, and all 3 `auth/*.js` ES modules passed (`exit code 0`). |
| Suite B — Existing Auth Contract Suite (`verify_auth_contracts.mjs`) | **FAIL (5/9 passed, 4 failed)** | Run completely unmodified (`exit code 1`). All 4 failures recorded as-is below. |
| Suite C — Organized Structure, Pipelines, Assets & Google/Magic-Link Checks | **PASS (6/6)** | Verified root docs, `assets/images/`, all 19 `.gitkeep` dirs, Google OAuth, and OTP removal (`exit code 0`). |
| Suite D — Live Chrome DevTools Browser QA (`127.0.0.1:4173` & Vercel) | **FAIL / BLOCKED** | Chrome remote debugging was not active (`DevToolsActivePort` missing). |

---

## 2. Suite A — JS Syntax, JSON & ES Module Parse (`6/6 PASS`)

- `PASS` | `node --check Negotiated_AI-main/sw.js` (`exit code 0`)
- `PASS` | `node --check Negotiated_AI-main/app.js` (`exit code 0`)
- `PASS` | `JSON.parse` on `Negotiated_AI-main/manifest.json` (`OK: manifest.json`)
- `PASS` | `vm.SourceTextModule` parse: `Negotiated_AI-main/auth/supabase-config.js` (`OK`)
- `PASS` | `vm.SourceTextModule` parse: `Negotiated_AI-main/auth/supabase-session.js` (`OK`)
- `PASS` | `vm.SourceTextModule` parse: `Negotiated_AI-main/auth/supabase-auth.js` (`OK`)

---

## 3. Suite B — Existing Unmodified Auth Contract Checks (`5/9 PASS, 4 FAIL`)

Executed completely unmodified via `node` (`exit code 1`):

- `PASS` | `index.html: #login-magic-link href points to auth.html?mode=magic`
- `PASS` | `index.html: #login-signup-link href points to auth.html?mode=signup`
- `PASS` | `auth.html: #panel-signin has switchAuthMode(magic) shortcut`
- `FAIL` | `auth.html: #panel-magic uses handleMagicPanelSubmit(event) and has #magic-otp-step + #resend-otp-btn`
  - **Observed Cause (Test Unmodified):** OTP UI (`#magic-otp-step`, `#resend-otp-btn`, `handleMagicPanelSubmit`) was intentionally removed per user request to keep Magic Link only. Kept `FAIL` verbatim.
- `FAIL` | `auth/supabase-auth.js: verifyOtp uses type email and exposes handleMagicPanelSubmit`
  - **Observed Cause (Test Unmodified):** OTP verification handler (`verifyOtp`, `handleMagicPanelSubmit`) was intentionally removed when switching to Magic Link only. Kept `FAIL` verbatim.
- `PASS` | `auth/supabase-config.js: uses Vercel origin redirect and keeps zero window globals`
- `PASS` | `auth/supabase-session.js: delegates private client and keeps zero key globals`
- `FAIL` | `app.js: handles auth callback errors, recovery redirect, and hash/code session wait`
  - **Observed Cause (Test Unmodified):** Test asserted literal `/type === 'recovery'/`, while `app.js` uses `if (authType === 'recovery')`. Kept `FAIL` verbatim.
- `FAIL` | `sw.js: bumped cache version and skips auth callback query caching`
  - **Observed Cause (Test Unmodified):** Test asserted exact `'memory-v10'`, whereas `sw.js` was subsequently updated to `'memory-v13'` for asset/OAuth cache invalidation. Kept `FAIL` verbatim.

---

## 4. Suite C — Organized Structure, Pipelines, Assets & OAuth Checks (`6/6 PASS`)

Verified via `node` (`exit code 0`, `6/6 passed, 0 failed`):

- `PASS` | `Root docs: README.md, final_architecture.md, .gitignore, .env.example exist`
- `PASS` | `Frontend images moved to assets/images/` (`favicon.jpg`, `splash_bg.jpg`, `home_botanical.jpg` moved out of root `Negotiated_AI-main/` and verified present in `Negotiated_AI-main/assets/images/`)
- `PASS` | `HTML/manifest/SW image refs updated to assets/images/` (`index.html`, `auth.html`, `privacy.html`, `terms.html`, `manifest.json`, `sw.js`)
- `PASS` | `Pipelines & architecture .gitkeep folders exist` (all 19 directories across `pipelines/`, `backend/`, `supabase/`, `evals/`, `infra/`, `docs/`, `.github/` verified)
- `PASS` | `Google Sign-In wired & GitHub OAuth removed` (`#google-oauth-btn` in `auth.html`, `#login-google-btn` in `index.html`, zero `github` references in `auth.html`)
- `PASS` | `OTP UI removed cleanly (Magic Link only)` (zero `magic-otp-code` or `verifyOtp` references in `auth.html` and `auth/supabase-auth.js`)

---

## 5. Suite D — Live Browser QA Suite (`FAIL / BLOCKED`)

Latest attempt by the `browser` QA subagent (`d1ae5a46-84b4-4c2a-88a3-42578ebccf1e`) was blocked before connecting to Chrome:

- **Status:** `FAIL / BLOCKED`
- **Exact Tool Error:**
  ```text
  Could not connect to Chrome. Check if Chrome is running and remote debugging is enabled by going to chrome://inspect/#remote-debugging.
  Cause: Could not find DevToolsActivePort for chrome at C:\Users\dhana\AppData\Local\Google\Chrome\User Data\DevToolsActivePort
  Cause: ENOENT: no such file or directory, open 'C:\Users\dhana\AppData\Local\Google\Chrome\User Data\DevToolsActivePort'
  ```

**Blocked / Unverified Live Browser Cases (Kept Unchanged as Failed/Blocked):**
1. `FAIL / BLOCKED` | Local `http://127.0.0.1:4173/` and `/auth.html` image load (`assets/images/*.jpg`), console/page errors, `#login-google-btn`, `#login-magic-link`, and single `#google-oauth-btn` UI rendering.
2. `FAIL / BLOCKED` | `auth.html?error=access_denied&error_description=Magic+link+expired` URL feedback banner check.
3. `FAIL / BLOCKED` | Live Vercel deployment (`https://memoryai-negotiatedai-main.vercel.app/` and `/auth.html`) end-to-end check.
