<p align="center">
  <img src="Negotiated_AI-main/assets/images/favicon.jpg" alt="Memory Logo" width="130">
</p>

<h1 align="center">Memory — Negotiated AI</h1>

<p align="center">
  <b>AI memory, in the open.</b><br>
  A consent-first, room-isolated, mask-before-LLM personal AI memory platform — nothing is saved silently,
  sensitive context stays firewalled by room, and every remembered fact is auditable, pausable, and yours.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/PWA-390x844%20Mobile--First-1A3929?style=flat-square" alt="PWA Mobile-First">
  <img src="https://img.shields.io/badge/Auth-Supabase%20JWT%20%2B%20Google%20%2B%20Magic%20Link-3D7A58?style=flat-square" alt="Supabase Auth">
  <img src="https://img.shields.io/badge/AI-Gemini%20BYOK%20%2B%20Dual--LLM%20Plan-4285F4?style=flat-square" alt="Gemini AI">
  <img src="https://img.shields.io/badge/Security-4--Layer%20Masking%20%2B%20TEE%20Spec-orange?style=flat-square" alt="Security Layers + TEE">
  <img src="https://img.shields.io/badge/Web%20Agents-TinyFish%20Ready-7F52FF?style=flat-square" alt="TinyFish Ready">
  <img src="https://img.shields.io/badge/Hosted-Vercel-black?style=flat-square" alt="Vercel">
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" alt="MIT License">
</p>

---

**Project Tag** — `PIEMR_03X_HACKATHONWIN`
**Live Frontend (PWA)** — [https://memoryai-negotiatedai-main.vercel.app/](https://memoryai-negotiatedai-main.vercel.app/)
**Architecture Blueprint** — [`final_architecture.md`](final_architecture.md)
**QA & Test Log** — [`evals/reports/TEST_REPORT.md`](evals/reports/TEST_REPORT.md)
**License** — [MIT](LICENSE)

Most AI assistants quietly decide what to remember about you behind the scenes, dump unrelated work and health context into one global bucket, and send raw sensitive details straight to external LLM APIs. **Memory flips that contract**: every potential memory is negotiated through a **Review Queue**, compartmentalised inside toggleable **Context Rooms**, and designed around a **4-layer PII masking + TEE confidential compute** roadmap.

**Jump to** — [The problem](#the-problem) · [What is live vs. architected](#what-is-live-today-vs-architected-roadmap) · [Why deterministic + AI layers both matter](#why-deterministic-rules-and-ai-both-matter) · [Verify this repo in 60 seconds](#verify-this-repo-in-60-seconds) · [What makes this hard](#what-makes-this-hard) · [Threat & privacy model](#threat--privacy-model) · [Capability matrix](#capability-matrix) · [Architecture](#architecture) · [4-layer masking & TEE](#4-layer-security-masking--tee-blueprint) · [TinyFish web-agent role](#tinyfish-negotiated-web-agent-integration) · [Technology choices](#technology-choices) · [Measured verification](#measured-verification) · [Run locally & deploy](#run-locally--deploy) · [Project layout](#project-layout) · [What's next](#whats-next) · [License](#license)

---

## Visual Overview

<p align="center">
  <img src="Negotiated_AI-main/assets/images/splash_bg.jpg" alt="Memory Splash Artwork" width="220">
  &nbsp;&nbsp;&nbsp;
  <img src="Negotiated_AI-main/assets/images/home_botanical.jpg" alt="Memory Botanical Home Theme" width="220">
</p>

| Asset / Screen Entry | File | Purpose |
| --- | --- | --- |
| Main PWA Shell (`390×844` mobile frame) | [`Negotiated_AI-main/index.html`](Negotiated_AI-main/index.html) | Splash, Login, Home, Chat, Review Queue, Vault, Detail Sheet, Rooms, Privacy Center, Admin, API Key setup |
| Standalone Auth Page | [`Negotiated_AI-main/auth.html`](Negotiated_AI-main/auth.html) | Sign in, Sign up, Magic Link, Password Reset, and Google OAuth in an isolated shell |
| Botanical Glass Styling | [`Negotiated_AI-main/styles.css`](Negotiated_AI-main/styles.css) | Frosted glass UI, 5-slot floating taskbar with solar-orbit center AI button, spring transitions |

---

## The problem

**Silent background memory breaks trust, leaks secrets, and pollutes future answers.**

1. **Global Data Exposure (Zero Awareness):** Standard chat assistants extract phone numbers, medical details, keys, and personal habits silently without masking or telling the user what was saved.
2. **Cross-Chat Context Bleed:** When work, health, and personal facts sit in one flat pool, unrelated older chats contradict or leak into brand-new conversations.
3. **No Reversibility or Provenance:** Once raw text is embedded into an opaque vector store or third-party cloud silo, users cannot inspect where a fact was used, temporarily pause it without losing it, or auto-expire stale context.

### How Negotiated Memory solves the flow

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant FE as Memory PWA
    participant M as PII Masker / Rooms
    participant AI as Gemini / LLM
    participant Q as Review Queue & Vault

    U->>FE: Shares prompt with personal or work context
    FE->>M: Check enabled Context Rooms (Work, Health, Personal) + Privacy toggles
    Note over M: Health/disabled rooms blocked; sensitive PII auto-masked
    M->>AI: Send only enabled masked room memories + user prompt
    AI-->>FE: Answer + optional Memory Draft suggestion (fact, room, retention)
    FE->>Q: Stage draft for user consent — nothing persisted silently
    U->>Q: Tap Keep, Edit, or Reject (feeds calibration / DPO log)
    Note over Q: Stored item can be Paused, Auto-Expired, Audited, or Wiped anytime
```

Nothing enters long-term memory without explicit user approval, and disabled rooms are excluded *before* inference starts.

---

## What is live today vs. architected roadmap

To keep documentation honest, **shipped PWA behaviour** and **scaffolded full-stack modules** are separated explicitly:

- **Live & deployed on Vercel (`Negotiated_AI-main/`):** Installable PWA mobile UI (`index.html`, `styles.css`, `app.js`, `sw.js`), decoupled **Supabase Auth** (`Email/Password`, `Magic Link`, `Reset Password`, `Google OAuth` via ES modules with zero `window` keys), per-user scoped state (`MAX_MEMORIES = 10`, `MAX_ROOMS = 6`, `DEFAULT_ROOMS`: Work, Health, Personal), **Review Queue** (`approvePending` / `rejectPending`), **Inline Drafts** (`keepDraftMemory` / `dismissDraft`), **Pause / Edit / Delete**, **Activity Log**, **Privacy Center** toggles, **Admin**, and **Gemini BYOK** (`askGemini` using `saveGeminiKey`).
- **Scaffolded for backend expansion (`backend/`, `pipelines/`, `supabase/`, `evals/`, `infra/`):** Modular folder layout ready for FastAPI SSE endpoints, PostgreSQL + `pgVector` + RLS migrations, Presidio 4-layer PII masking, 6-Layer Calibration & LoRA/DPO preference pipelines, TinyFish web agents (`TinySearch + AgentQL`, `Mino`, `Reef`), Promptfoo isolation evals, and TEE (`AMD SEV-SNP / Intel TDX`) enclave deployment.

---

## Why deterministic rules and AI both matter

| Layer | Mechanism | Why this belongs here |
| --- | --- | --- |
| **Auth & Row Ownership** | **Deterministic** (`Supabase Auth JWT` + `PostgreSQL RLS`) | Access isolation must be enforced cryptographically/relationally at the database row level, never by prompting an LLM |
| **Context Room Firewall** | **Deterministic** (`room_id` + `enabled` boolean filter) | Disabled rooms (*Health*, *Personal*) must be filtered out strictly before retrieval or prompt assembly |
| **Consent Negotiation** | **Human-in-the-loop** (`Review Queue`: Keep / Edit / Reject) | The user—not an automated background extractor—owns the final write decision |
| **PII Redaction Gate** | **Deterministic + NER** (`Regex` + `Microsoft Presidio` plan) | API keys, cards, phones, and passwords are caught and masked *before* leaving client/gateway boundaries |
| **Extraction & Reasoning** | **AI Models** (`Gemini` BYOK live; Dual-LLM router planned) | Summarizing open-ended conversation into crisp candidate facts and personalized answers requires language understanding |
| **Lifecycle & Retention** | **Deterministic** (`Pause` state + `retention` expiry + `Audit Log`) | Time-based expiry and pause suppression must be exact and 100% compliant when queried |

---

## Verify this repo in 60 seconds

Every statement about the current codebase maps directly to an inspectable file:

| Claim | Open this | What you will find |
| --- | --- | --- |
| Decoupled Supabase Auth with zero `window` keys | [`Negotiated_AI-main/auth/supabase-config.js`](Negotiated_AI-main/auth/supabase-config.js) | Module-scoped `_SUPABASE_CONFIG`, `createPrivateSupabaseClient()`, Vercel & local redirects |
| Minimal frozen auth bridge to main app | [`Negotiated_AI-main/auth/supabase-session.js`](Negotiated_AI-main/auth/supabase-session.js) | `window.SupabaseAuthBridge` exposing only session, password, Google OAuth, and sign-out methods |
| Magic Link, Reset, Sign-Up & Google OAuth | [`Negotiated_AI-main/auth/supabase-auth.js`](Negotiated_AI-main/auth/supabase-auth.js) | `handleSignIn`, `handleSignUp`, `handleMagicLink`, `handleResetPassword`, `handleOAuthLogin` |
| Isolated Context Rooms & Review Queue | [`Negotiated_AI-main/app.js`](Negotiated_AI-main/app.js) | `DEFAULT_ROOMS`, `approvePending`, `rejectPending`, `keepDraftMemory`, `togglePauseMemory`, `toggleRoomEnabled` |
| Gemini BYOK integration | [`Negotiated_AI-main/app.js`](Negotiated_AI-main/app.js) | `saveGeminiKey`, `testGeminiKey`, `askGemini` calling Gemini directly when user supplies a key |
| PWA offline & auth callback safety | [`Negotiated_AI-main/sw.js`](Negotiated_AI-main/sw.js) | Cache `memory-v13`, skips caching URLs containing `code`, `token_hash`, or `error` auth params |
| Organized pipeline & backend directories | [`final_architecture.md`](final_architecture.md) | Complete blueprint mapping `Negotiated_AI-main/`, `backend/`, `pipelines/`, `supabase/`, `evals/`, `infra/` |
| Honest, unmodified test log | [`evals/reports/TEST_REPORT.md`](evals/reports/TEST_REPORT.md) | Recorded syntax checks, unmodified legacy contract failures, structure verification, and Chrome blocker |

---

## What makes this hard

Five engineering constraints that shaped the architecture:

1. **Zero Secret Exposure on Static Hosting:** Vercel hosts static client files (`Negotiated_AI-main/`), so Supabase URL/keys cannot leak globally onto `window` and Gemini runs **BYOK** (user-supplied key in browser) until the FastAPI backend proxy takes over hosted server keys.
2. **Auth Callback & Service Worker Races:** Magic Link and Google OAuth return to Vercel with `#access_token`, `?code=`, or `#error_description`. If the Service Worker caches callback URLs or the splash timer flips screens before `detectSessionInUrl` settles, login appears broken—fixed cleanly via URL callback inspection in `app.js` / `supabase-auth.js` and auth-param bypass in `sw.js`.
3. **Masking *Before* Inference (Not After):** Sending raw PII to external LLM APIs or vector embeddings creates permanent privacy exposure (including vector-inversion risks). Sensitive strings must be masked *prior* to LLM calls and vector indexing while preserving user inspection via **Tap-to-Reveal** + AES-256-GCM vault separation.
4. **Vector Entanglement vs. True Forgetting:** Naive vector stores cannot easily suspend or expire a single memory selectively. Pairing relational status (`active` / `paused` / `expires_at`) inside the same Postgres RLS database ensures paused or expired items are excluded immediately from retrieval.
5. **External LLM vs. Hardware TEE Boundary:** Standard external LLM APIs execute outside your server memory. Therefore, confidential protection requires *either* strict Layer-1/2 masking before external API calls *or* routing sensitive rooms (`Health`, `Finance`, `Vault`) into attested **TEE Enclaves** (`AMD SEV-SNP / Intel TDX / Confidential GPUs`) so unsealed context never leaves hardware-encrypted RAM.

---

## Threat & privacy model

| Failure / Threat Vector | In Scope? | How Memory Answers It |
| --- | --- | --- |
| Accidental global exposure of Supabase client/keys in client code | Yes | Private ES modules (`auth/*.js`) freeze exports and expose no keys on `window` |
| Unauthorized cross-room memory leakage (`Health` → `Work`) | Yes | Toggleable Context Rooms + server-side `room_id` pre-filtering + Postgres RLS (`auth.uid() = user_id`) |
| Silent memory capture of passwords, cards, or medical details | Yes | Draft staging (`Review Queue`: Keep/Reject/Edit) + Auto-Mask PII before persistence/inference |
| Prompt injection hidden inside a stored memory | Planned (`backend/security/`) | Retrieval wrapped in `<untrusted_memory>` XML sandboxing + input sanitization |
| Unencrypted server RAM / DB admin inspection | Planned (`infra/tee/` + `crypto_vault.py`) | Per-user DEK envelope encryption + Remote Attestation before KMS unseals secrets inside TEEs |
| Compromised user OS / rooted handset | Out of scope | Client-side BYOK storage and browser runtime trust the user's device environment |

---

## Capability matrix

| Capability | Status | Evidence / Target Path |
| --- | --- | --- |
| **Mobile-first `390×844` PWA shell & Botanical Glass UI** | ✅ Live | [`Negotiated_AI-main/index.html`](Negotiated_AI-main/index.html), [`Negotiated_AI-main/styles.css`](Negotiated_AI-main/styles.css), [`Negotiated_AI-main/assets/images/`](Negotiated_AI-main/assets/images) |
| **Supabase Auth (Password, Magic Link, Reset, Google OAuth)** | ✅ Live | [`Negotiated_AI-main/auth.html`](Negotiated_AI-main/auth.html), [`Negotiated_AI-main/auth/`](Negotiated_AI-main/auth) |
| **Consent Review Queue, Inline Drafts, Pause, Edit, Delete & Audit** | ✅ Live | [`Negotiated_AI-main/app.js`](Negotiated_AI-main/app.js) (`approvePending`, `rejectPending`, `keepDraftMemory`, `togglePauseMemory`, `createActivity`) |
| **Isolated Context Rooms & Gemini BYOK Chat** | ✅ Live | [`Negotiated_AI-main/app.js`](Negotiated_AI-main/app.js) (`DEFAULT_ROOMS`, `toggleRoomEnabled`, `saveGeminiKey`, `askGemini`) |
| **FastAPI Backend, Presidio 4-Layer Masking & SSE Streaming** | 🏗️ Scaffolded | [`backend/api/`](backend/api), [`backend/security/`](backend/security) |
| **PostgreSQL + pgVector Hybrid RAG + Calibration & DPO Pipelines** | 🏗️ Scaffolded | [`supabase/migrations/`](supabase/migrations), [`pipelines/`](pipelines) |
| **TinyFish Negotiated Web Agent (`TinySearch`, `Mino`, `Reef`)** | 🏗️ Scaffolded | [`backend/tinyfish/`](backend/tinyfish), [`pipelines/ingestion/`](pipelines/ingestion) |
| **Confidential TEE Enclaves (`SEV-SNP` / `TDX`) & Promptfoo Evals** | 🏗️ Scaffolded | [`infra/tee/`](infra/tee), [`evals/`](evals) |

---

## Architecture

Events move through decoupled security, consent, and AI stages so raw secrets never reach external LLM providers or cross room boundaries:

```mermaid
flowchart LR
    U["User (PWA UI / Auth)"] --> FE["Negotiated_AI-main/<br/>index.html · app.js · auth/"]
    FE -->|"JWT Auth & OAuth"| SUPA_AUTH["Supabase Auth"]
    FE -->|"SSE / REST (Phase 2)"| GW["FastAPI Gateway<br/>backend/api/"]

    GW --> L2["Security & Injection Gate<br/>Presidio PII + XML Sandbox"]
    L2 --> RTR["Dual-LLM Router<br/>backend/ai/"]

    RTR -->|"Masked tokens only"| EXT["Claude / Gemini / Groq"]
    RTR -->|"Sensitive rooms"| TEE["TEE Enclave Inference<br/>AMD SEV-SNP / Intel TDX"]

    GW --> TF["TinyFish Web Agents<br/>TinySearch + AgentQL + Mino + Reef"]
    TF -->|"Auto-Mask PII"| QUEUE["Review Queue<br/>Keep / Edit / Reject"]

    QUEUE -->|"Approved + Calibrated"| DB[("Supabase PostgreSQL<br/>RLS + pgVector + AES-256 Vault")]
    DB --> PIPE["pipelines/<br/>embeddings · calibration · dpo · retention"]
```

---

## 4-Layer Security, Masking & TEE Blueprint

| Layer | Mechanism | Protection Guarantee | Owner Visibility |
| --- | --- | --- | --- |
| **Layer 1: Client Edge** | Pre-flight PII masking (`Privacy Center` toggles) | Masks secrets locally before leaving the device | Masked preview + owner Tap-to-Reveal |
| **Layer 2: API & Guardrails** | Supabase JWT + Presidio re-scan + `<untrusted_memory>` sandboxing + Room Firewall | Blocks cross-room context bleed, prompt injection, and unauthenticated requests | Controlled directly via Privacy Center & Room toggles |
| **Layer 3: Hardware TEE** | `AMD SEV-SNP` / `Intel TDX` Confidential VMs (`infra/tee/`) | Encrypts runtime RAM; KMS releases keys only after cryptographic Remote Attestation | Unsealed strictly inside verified enclave for the authenticated session |
| **Layer 4: Encrypted DB & Evals** | Postgres RLS + `pgVector` on masked text + AES-256-GCM DEKs + Promptfoo CI | Zero cross-user/room leakage, vector-inversion protection, 100% forget compliance | Full audit trail visible in Home / Activity logs |

---

## TinyFish Negotiated Web-Agent Role

When wired into `backend/tinyfish/` and `pipelines/ingestion/`, **TinyFish** acts strictly as the **live web & browser-execution arm** governed by Memory's rooms and approval queue:

- **`TinySearch + AgentQL`** : Fetches clean live JSON and Markdown from links or docs given by the user, extracts structured facts, and passes them through the **Auto-Mask PII** layer before anything is staged.
- **`TinyAgent + Mino Runs` (`+ Gemini Brain`)** : Pairs reasoning with headless browser automation to execute web tasks and return staged results as **Inline Save & Action Drafts** instead of acting silently.
- **`Reef Replay + Review Queue`** : Attaches visual run traces and extracted source snapshots inside the **Review Queue** so users verify *where* web data originated before tapping **Keep / Approve / Reject**.
- **`Tetra Cloud + TinyBrowser Serverless Fleet`** : Runs isolated cloud browser instances bound by **BYOK Keys, RLS, Room Boundaries & Full Wipe** controls.

---

## Technology choices

| Layer | Choice | Why selected over alternatives |
| --- | --- | --- |
| **Frontend (Live)** | Vanilla ES Modules + HTML5/CSS3 PWA (`390×844`) | Zero-build static hosting on Vercel with instant load, offline `sw.js`, and clear migration path to React Native / Expo |
| **Auth** | Supabase Auth (`ES module bridge`, zero globals) | Supports Email/Password, Magic Link, Password Reset, and Google OAuth with JWTs ready for Postgres RLS—without exposing keys on `window` |
| **Backend (Target)** | FastAPI (Python) + SSE streaming | Native async streaming and first-class Python support for Presidio PII masking, RAG, and ML calibration |
| **Database & RAG (Target)** | Supabase PostgreSQL + `pgVector` + `tsvector` + RLS | Enforces `user_id` and `room_id` isolation at the SQL row level inside the same ACID store as relational audit logs (avoiding split-DB RLS drift) |
| **Security & Evals** | Microsoft Presidio + AES-256-GCM + SEV-SNP/TDX + Promptfoo | Prevents PII from entering embeddings/LLMs and gates CI on 0% cross-room leakage and 100% pause/expiry compliance |

---

## Measured verification

Recorded unmodified in [`evals/reports/TEST_REPORT.md`](evals/reports/TEST_REPORT.md) (no failing tests were edited or hidden):

| Suite | Latest Result | What was checked |
| --- | --- | --- |
| **Suite A — Syntax, JSON & ES Modules** | **6 / 6 PASS** | `node --check` (`sw.js`, `app.js`), `JSON.parse` (`manifest.json`), `vm.SourceTextModule` (`auth/supabase-*.js`) |
| **Suite B — Legacy OTP/Redirect Contract Suite** | **5 / 9 PASS, 4 FAIL** | Kept unmodified: fails intentionally on removed OTP DOM/handlers after switching to Magic Link-only and `sw.js` `memory-v13` |
| **Suite C — Repo Structure, Assets & OAuth Checks** | **6 / 6 PASS** | Root docs, `assets/images/*.jpg` move & refs, all 19 `.gitkeep` dirs, Google OAuth wired, GitHub removed, OTP UI removed |
| **Suite D — Live Chrome DevTools QA** | **BLOCKED** | Chrome remote debugging (`DevToolsActivePort`) was inactive on the host during run |

---

## Run locally & deploy

### Prerequisites
- Python 3 (for local static serving) and Node.js 18+ (for syntax/contract checks)
- A Supabase project for Auth (`https://dakumnvbfnetieslhsle.supabase.co` configured in `auth/supabase-config.js`)

### Local run

```powershell
# 1. Copy env template when setting up backend/pipeline variables
Copy-Item .env.example .env

# 2. Serve the live frontend PWA locally
python -m http.server 4173 --bind 127.0.0.1 --directory Negotiated_AI-main
```

Open `http://127.0.0.1:4173/` or `http://127.0.0.1:4173/auth.html`.

### Vercel & Supabase setup checklist
1. **Vercel:** Connect GitHub repo with **Root Directory** = `Negotiated_AI-main` (`vercel.json` keeps `cleanUrls: false` and `no-cache` headers on `/sw.js`).
2. **Supabase → Authentication → URL Configuration:** Set **Site URL** to `https://memoryai-negotiatedai-main.vercel.app/` and **Redirect URLs** to `https://memoryai-negotiatedai-main.vercel.app/**` (plus `http://127.0.0.1:4173/**`).
3. **Supabase → Sign In / Providers → Google:** Enable Google provider with your Web Client ID and Client Secret (`https://dakumnvbfnetieslhsle.supabase.co/auth/v1/callback`).

---

## Project layout

```text
Negotiated_AI-main/                          # Git repository root
├── README.md                                # Project documentation (this file)
├── LICENSE                                  # MIT License
├── final_architecture.md                    # System architecture blueprint
├── .gitignore                               # Environment, cache & OS exclusions
├── .env.example                             # Backend, LLM, TinyFish & TEE env template
│
├── Negotiated_AI-main/                      # Deployed Vercel PWA Frontend (Root Directory)
│   ├── index.html                           # Mobile PWA shell & screens
│   ├── styles.css                           # Botanical Glass UI & floating taskbar
│   ├── app.js                               # Client router, Context Rooms, Review Queue & Gemini BYOK
│   ├── auth.html                            # Sign-in / Sign-up / Magic Link / Reset / Google OAuth
│   ├── auth/                                # Decoupled Supabase ES modules (no window globals)
│   ├── assets/images/                       # favicon.jpg · splash_bg.jpg · home_botanical.jpg
│   ├── privacy.html · terms.html            # Public legal policies
│   └── manifest.json · sw.js · vercel.json  # PWA manifest, Service Worker & hosting config
│
├── backend/                                 # FastAPI API, 4-Layer Security, AI & TinyFish modules
│   ├── api/ · security/ · ai/
│   └── tinyfish/ · workers/ · tests/
│
├── pipelines/                               # Offline & async data/ML workflows
│   └── ingestion/ · embeddings/ · calibration/ · dpo_training/ · retention/
│
├── supabase/                                # PostgreSQL schema, pgVector & RLS migrations
│   └── migrations/ · seed/
│
├── evals/                                   # Promptfoo guardrail datasets & QA reports
│   └── datasets/ · reports/TEST_REPORT.md
│
├── infra/                                   # Container & TEE Confidential Compute specs
│   └── docker/ · tee/
│
├── docs/                                    # Additional engineering specifications
└── .github/workflows/                       # CI syntax & guardrail automation
```

---

## What's next

- **Phase 1 — FastAPI + Supabase RLS Migration:** Implement `supabase/migrations/` (`rooms`, `memories`, `activity_log` with `auth.uid() = user_id` RLS) and server-side `/v1/chat` + Presidio PII masking in `backend/`.
- **Phase 2 — Hybrid `pgVector` RAG + Promptfoo Evals:** Wire `pipelines/ingestion/` and `pipelines/embeddings/` with automated Promptfoo CI gates enforcing 0% cross-room leakage.
- **Phase 3 — Sovereign TEE + Custom DPO Calibration Model:** Export anonymized Keep / Reject / Edit preference feedback from `pipelines/dpo_training/` and route sensitive rooms (`Health`, `Vault`) inside `AMD SEV-SNP / Intel TDX` enclaves.
- **Phase 4 — Browser Extension & MCP Bridge:** Connect the same room-firewalled, masked Memory Vault into desktop coding tools and third-party web AI tabs.

---

## License

**MIT** — see [`LICENSE`](LICENSE).

Copyright (c) 2026 Dhananjay Gurjar.
