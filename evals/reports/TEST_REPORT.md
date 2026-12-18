# Memory App — Auth, OTP & Magic Link Test Report

**Timestamp:** 2026-12-16 11:34 IST
**Targets Tested:**
- Local workspace files & server (`http://127.0.0.1:4173/`, background task `task-494`)
- Live Vercel deployment (`https://memoryai-negotiatedai-main.vercel.app/`)

> **Rule Followed:** No failing or blocked test assertions were modified, relaxed, or removed. Every failure is recorded as-is below.

---

## 1. Summary

| Suite | Result | Notes |
| --- | --- | --- |
| JS Syntax & ES Module Parse (`node --check`, `vm.SourceTextModule`) | **PASS (5/5)** | `sw.js`, `app.js`, and all 3 `auth/*.js` ES modules parsed cleanly (`exit code 0`). |
| Auth & Redirect Contract Suite (`verify_auth_contracts.mjs`) | **FAIL (8/9 passed, 1 failed)** | Exited with code `1`. One assertion failed verbatim on `app.js`. Kept unmodified. |
| Live Chrome DevTools Browser QA (`http://127.0.0.1:4173/` & Vercel) | **FAIL / BLOCKED** | Chrome remote debugging was not active (`DevToolsActivePort` missing). |

---

## 2. Suite A — JS Syntax & ES Module Parse (`PASS`)

Verified after the final edit:

- `PASS` | `node --check sw.js` (`exit code 0`)
- `PASS` | `node --check app.js` (`exit code 0`)
- `PASS` | `vm.SourceTextModule` parse: `auth/supabase-config.js` (`OK`)
- `PASS` | `vm.SourceTextModule` parse: `auth/supabase-session.js` (`OK`)
- `PASS` | `vm.SourceTextModule` parse: `auth/supabase-auth.js` (`OK`)

---

## 3. Suite B — Auth & Redirect File-Contract Checks (`8/9 PASS, 1 FAIL`)

Executed unmodified via `node` (`exit code 1`):

- `PASS` | `index.html: #login-magic-link href points to auth.html?mode=magic`
- `PASS` | `index.html: #login-signup-link href points to auth.html?mode=signup`
- `PASS` | `auth.html: #panel-signin has switchAuthMode(magic) shortcut`
- `PASS` | `auth.html: #panel-magic uses handleMagicPanelSubmit(event) and has #magic-otp-step + #resend-otp-btn`
- `PASS` | `auth/supabase-auth.js: verifyOtp uses type email and exposes handleMagicPanelSubmit`
- `PASS` | `auth/supabase-config.js: uses Vercel origin redirect and keeps zero window globals`
- `PASS` | `auth/supabase-session.js: delegates private client and keeps zero key globals`
- `FAIL` | `app.js: handles auth callback errors, recovery redirect, and hash/code session wait`
  - **Observed Failure Detail:** Test assertion looked literally for `/type === 'recovery'/`, while `app.js` uses `if (authType === 'recovery')`. Kept `FAIL` verbatim without modifying the test.
- `PASS` | `sw.js: bumped cache version and skips auth callback query caching`

---

## 4. Suite C — Live Browser QA Suite (`FAIL / BLOCKED`)

Two attempts by the `browser` QA subagent (`64ce8dec-d886-4b6b-829b-32e69139defb`) failed before any live DOM/network check could execute:

- **Status:** `FAIL / BLOCKED`
- **Exact Tool Error (`list_pages`):**
  ```text
  Could not connect to Chrome. Check if Chrome is running and remote debugging is enabled by going to chrome://inspect/#remote-debugging.
  Cause: Could not find DevToolsActivePort for chrome at C:\Users\dhana\AppData\Local\Google\Chrome\User Data\DevToolsActivePort
  Cause: ENOENT: no such file or directory, open 'C:\Users\dhana\AppData\Local\Google\Chrome\User Data\DevToolsActivePort'
  ```

**Blocked / Unverified Live Browser Cases (Kept Unchanged as Failed/Blocked):**
1. `FAIL / BLOCKED` | Load `http://127.0.0.1:4173/` → `#screen-login` → click `#login-magic-link` → verify redirect to `auth.html?mode=magic`.
2. `FAIL / BLOCKED` | Load `http://127.0.0.1:4173/auth.html?mode=signin` → click `"Sign in with Email OTP or Magic Link →"` → verify switch to `#panel-magic`.
3. `FAIL / BLOCKED` | Submit `#panel-magic` (`POST /auth/v1/otp`) → verify live Supabase response (`200 OK` vs `429 email rate limit exceeded`), `#magic-otp-step` Enter-key submit (`verifyOtp`), and `#resend-otp-btn`.
4. `FAIL / BLOCKED` | URL callback handling (`?error_description=...` on `index.html` and `auth.html`).
5. `FAIL / BLOCKED` | Live Vercel deployment (`https://memoryai-negotiatedai-main.vercel.app/` and `/auth.html`) rendering, console/network errors, and OAuth checks (note: local fixes are uncommitted until pushed to `origin/main`).

---

## 5. Why OTP / Magic Link Failed & What Was Fixed

### Code Bugs Fixed Locally
1. **No link toward Magic Link from Sign In (`index.html`, `auth.html`):**
   - `#screen-login` in `index.html` previously sent `"New here? Create account or use Magic Link →"` to `auth.html?mode=signup`. Added a dedicated `#login-magic-link` button pointing directly to `auth.html?mode=magic` and separated `#login-signup-link` (`auth.html?mode=signup`).
   - Added `"Sign in with Email OTP or Magic Link →"` inside `#panel-signin` on `auth.html`.
2. **Enter key while typing OTP re-sent a new OTP (`auth.html`, `auth/supabase-auth.js`):**
   - `#magic-otp-code` was inside `<form id="panel-magic" onsubmit="handleMagicLink(event)">`, so pressing Enter submitted the form to resend instead of verifying the OTP. Added `handleMagicPanelSubmit(event)` to route visible OTP-step submissions to `handleVerifyOtp()`, updated `#verify-otp-btn` to `type="submit"`, and wired loading state onto `#resend-otp-btn`.
3. **Magic Link return callback & URL errors silently ignored (`app.js`, `auth/supabase-auth.js`, `auth/supabase-config.js`, `sw.js`):**
   - Normalized production `redirectTo` to `https://memoryai-negotiatedai-main.vercel.app/` so it matches both exact root URL and `/**` entries in Supabase URL Configuration.
   - Added URL `#error_description` / `?error_description`, `type=recovery`, and `#access_token` / `?code=` callback handling on both `index.html` (`app.js`) and `auth.html` (`auth/supabase-auth.js`), skipped auth query caching in `sw.js`, and bumped cache to `memory-v10`.

### Required Supabase Dashboard Settings (Cannot Be Changed in Frontend Code)
- **Why no OTP appears inside emails:** In Supabase Dashboard → **Authentication → NOTIFICATIONS → Emails → Magic Link**, the email template must include `{{ .Token }}` (otherwise Supabase sends only `{{ .ConfirmationURL }}`).
- **Why Supabase rate-limits or drops emails:** Supabase's default built-in SMTP caps emails strictly (~2/hour). Connect a Custom SMTP provider under Supabase Project Settings if testing repeatedly.
- **Why Magic Link falls back to `localhost`:** In Supabase Dashboard → **Authentication → URL Configuration**, **Site URL** must be `https://memoryai-negotiatedai-main.vercel.app/` and **Redirect URLs** must include `https://memoryai-negotiatedai-main.vercel.app/**` (plus `http://127.0.0.1:4173/**` for local runs).
