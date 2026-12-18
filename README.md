# Memory (`Negotiated_AI`) —
**AI memory, in the open.** A consent-first, room-isolated, mask-before-LLM AI memory workspace with Supabase Auth, FastAPI guardrails, hybrid RAG + calibration pipelines, TinyFish web agents, and TEE enclave readiness.

See [final_architecture.md](./final_architecture.md) for the full system blueprint.

---

## Project Layout

| Directory | Purpose |
| --- | --- |
| `Negotiated_AI-main/` | **Deployed Vercel PWA Frontend** (`index.html`, `auth.html`, `auth/`, `assets/images/`, `sw.js`, `vercel.json`) |
| `backend/` | **FastAPI Service** (`api/`, `security/`, `ai/`, `tinyfish/`, `workers/`, `tests/`) |
| `pipelines/` | **Data & ML Pipelines** (`ingestion/`, `embeddings/`, `calibration/`, `dpo_training/`, `retention/`) |
| `supabase/` | **PostgreSQL + pgVector + RLS** (`migrations/`, `seed/`) |
| `evals/` | **LLM & Guardrail Evaluations** (`datasets/`, `reports/TEST_REPORT.md`) |
| `infra/` | **Deployment & Confidential Compute** (`docker/`, `tee/`) |
| `docs/` | **Architecture & Engineering Docs** |
| `.github/workflows/` | **CI/CD Automation** |

---

## Quick Start (Frontend PWA)

```powershell
# 1. Copy environment template before configuring backend services
Copy-Item .env.example .env

# 2. Run static frontend locally
python -m http.server 4173 --bind 127.0.0.1 --directory Negotiated_AI-main
```

Deployment uses **Vercel** with Root Directory set to `Negotiated_AI-main`.
