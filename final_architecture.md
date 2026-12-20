# Memory — Final Full-Stack & Pipeline Architecture

> Clean, modular repository organizing the deployed **Vercel PWA frontend** (`Negotiated_AI-main/`) alongside dedicated directories for **FastAPI**, **ML/Data Pipelines**, **4-Layer Security + TEE**, **TinyFish Web Agents**, **Supabase PostgreSQL/pgVector/RLS**, **Evals**, **Infra**, and **CI/CD**.

---

## 1. Repository & Directory Structure

```text
Negotiated_AI-main/                          # Git Repository Root
├── README.md                                # Repository guide & quick start
├── LICENSE                                  # MIT License
├── final_architecture.md                    # Master architecture blueprint (this file)
├── .gitignore                               # Secret, cache & environment exclusions
├── .env.example                             # Template of required backend/AI/TEE env keys
│
├── Negotiated_AI-main/                      # Deployed PWA Frontend (Vercel Root Directory)
│   ├── index.html                           # 390×844 PWA shell (Splash, Login, Home, Chat, Queue, Vault, Rooms, Privacy)
│   ├── styles.css                           # Botanical Glass design tokens, animations & floating taskbar CSS
│   ├── app.js                               # Client router, Context Rooms, PII masking, Review Queue, Gemini BYOK chat
│   ├── auth.html                            # Standalone Sign-in / Sign-up / Magic Link / Reset / Google OAuth UI
│   ├── auth/                                # Decoupled Supabase Auth ES modules (zero window globals, zero backend)
│   │   ├── supabase-config.js               # Supabase URL, publishable key & Vercel redirect URLs
│   │   ├── supabase-session.js              # Private session & Google OAuth bridge (window.SupabaseAuthBridge)
│   │   └── supabase-auth.js                 # Auth form & OAuth/Magic Link UI handlers
│   ├── assets/
│   │   └── images/                          # Visual & icon assets
│   │       ├── favicon.jpg
│   │       ├── splash_bg.jpg
│   │       └── home_botanical.jpg
│   ├── privacy.html                         # Public Privacy Policy
│   ├── terms.html                           # Public Terms of Service
│   ├── manifest.json                        # Installable PWA metadata
│   ├── sw.js                                # Network-first Service Worker (memory-v13)
│   └── vercel.json                          # Vercel routing (cleanUrls: false) & /sw.js no-cache headers
│
├── backend/                                 # FastAPI API & Service Modules (Render / Railway / TEE VM)
│   ├── api/                                 # Versioned REST & SSE contracts (/v1/chat, /memories, /rooms, /audit, /web-agent)
│   ├── security/                            # 4-Layer Privacy & TEE Gate (JWT, Presidio PII masker, XML sandbox, AES-256-GCM, SEV-SNP/TDX)
│   ├── ai/                                  # Dual-LLM router, 6-Layer Calibration score, RAG retrieval & DPO logger
│   ├── tinyfish/                            # TinySearch+AgentQL, TinyAgent/Mino browser orchestration & Reef Replay
│   ├── workers/                             # Async background queues & scheduled retention cleanup
│   └── tests/                               # Backend unit & API contract tests
│
├── pipelines/                               # Modular Data, RAG & ML Training Pipelines
│   ├── ingestion/                           # Link/doc/TinySearch extraction -> Auto-Mask PII -> chunking pipeline
│   ├── embeddings/                          # Masked bge-small / pgVector + tsvector hybrid indexing pipeline
│   ├── calibration/                         # 6-Layer memory scoring & Keep/Reject calibration weights pipeline
│   ├── dpo_training/                        # Anonymized Keep/Reject/Edit dataset export & PyTorch LoRA/DPO fine-tuning
│   └── retention/                           # Scheduled expiry, pause enforcement & hard-wipe pipeline
│
├── supabase/                                # PostgreSQL Schema, pgVector & Row-Level Security (RLS)
│   ├── migrations/                          # SQL migrations (rooms, memories, activity_log, hybrid RPC, DPO tables)
│   └── seed/                                # Dev room templates & test fixtures
│
├── evals/                                   # Guardrail Evaluations & QA Artifacts
│   ├── datasets/                            # Promptfoo zero-cross-room leakage & PII-masking recall test suites
│   └── reports/
│       └── TEST_REPORT.md                   # Auth/redirect & browser QA execution reports
│
├── infra/                                   # Containers & Confidential Hardware Specs
│   ├── docker/                              # FastAPI & pipeline Dockerfiles / Compose definitions
│   └── tee/                                 # AMD SEV-SNP / Intel TDX Confidential VM & KMS attestation policies
│
├── docs/                                    # Architecture visuals, screenshots & specs
│   ├── memory_architecture.jpg              # Clean 4-stage architecture diagram
│   └── screenshots/                         # 01_splash · 02_auth · 03_home · 04_rooms · 05_chat · 06_vault (.jpg)
│
└── .github/
    └── workflows/                           # Automated CI/CD (syntax/contract checks & Promptfoo guardrail gate)
```

---

## 2. Why This Layout Scales Cleanly

- **Vercel Deployment Safety (`Negotiated_AI-main/`):** Only runtime web files and `assets/images/` stay inside the Vercel root—root docs and QA reports sit outside at repository level (`README.md`, `final_architecture.md`, `evals/reports/TEST_REPORT.md`).
- **Clear Pipeline Separation (`pipelines/`):** Ingestion, embeddings, 6-layer calibration, LoRA/DPO training, and retention cleanup each run independently of real-time FastAPI routes (`backend/api/`).
- **Security Hygiene (`.gitignore` + `.env.example`):** Credentials stay outside Git while every environment variable expected across Supabase, LLMs, TinyFish, and TEEs is documented in `.env.example`.
