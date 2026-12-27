# SurakshaSetu

> **Samjho, Kharido, Claim Karo — Apni Bhasha Mein, WhatsApp Par.**

SurakshaSetu is a full-stack, multilingual insurtech platform designed to make life insurance understandable, accessible, trustworthy, and easier to claim for Indian families, first-time buyers, gig workers, and rural households.

> **Disclaimer:** This repository runs in sandbox/demo mode by default when live third-party credentials are not configured. Premium illustrations, policy health scores, payment records, OCR extractions, and claim submissions are educational/simulated demonstrations and do not represent issued SBI Life policies, guaranteed approvals, or real claim settlements.

---

## Core Modules

1. **SAMJHO — Voice AI Saathi**
   - Multilingual text & voice assistant in **Hindi**, **Gujarati**, **Bhojpuri**, and **English**.
   - Simple explanations of term insurance, premium, sum assured, nominee, exclusions, grace period, and claims.
   - Configurable LLM provider (`gemini`, `openai`, or `sandbox` fallback).
2. **KHARIDO — Agent Fraud Shield & Micro-Insurance**
   - Server-verified agent QR tokens with status tracking (`Verified`, `Pending`, `Suspended`, `Revoked`) and fraud reporting.
   - Micro-insurance catalogue, affordability calculator, product comparison, and eligibility checks.
3. **BHAROSA — Policy Health Score**
   - 0–100 Policy Health Score with transparent factor breakdown (payment consistency, upcoming dues, lapse risk, documents, nominee completeness).
   - Due reminders, grace-period alerts, and payment history.
4. **CLAIM — Guided OCR Claim Initiation**
   - Upload a death certificate photo/PDF for OCR-assisted draft extraction.
   - Mandatory human verification of extracted fields before submission; AI never independently approves or rejects claims.
   - Claim status tracking timeline.

---

## Architecture & Monorepo Structure

```text
.
├── apps/
│   ├── api/            # NestJS backend (REST APIs, JWT/RBAC, WebSockets, adapters)
│   └── web/            # Next.js 15 + React + TypeScript + Tailwind CSS frontend
├── packages/
│   └── shared/         # Shared types, roles, languages & Policy Health Score engine
├── supabase/
│   ├── migrations/     # PostgreSQL schema & Row-Level Security (RLS) policies
│   └── seed.sql        # Sample seed data
├── docs/
│   ├── ARCHITECTURE.md
│   └── SETUP_AND_DEMO.md
├── docker-compose.yml  # Optional local PostgreSQL container
├── .env.example        # Environment variable template
└── run.bat             # Windows quick-start launcher (builds if needed, starts prod)
```

### Tech Stack
- **Frontend:** Next.js 15, React, TypeScript, Tailwind CSS, Lucide Icons, Recharts
- **Backend:** NestJS, TypeScript, REST APIs, Socket.IO WebSockets, Adapter Pattern (`AI`, `OCR`, `WhatsApp`, `Insurance`)
- **Database:** PostgreSQL / Supabase (with automatic in-memory `DemoStoreService` fallback when DB is unavailable)

---

## Portals & Routes

| Portal | Key Routes |
| --- | --- |
| **Public** | `/`, `/login`, `/verify/[token]` |
| **Customer** | `/customer`, `/customer/policies`, `/customer/understand`, `/customer/explore`, `/customer/verify-agent`, `/customer/payments`, `/customer/health`, `/customer/claims`, `/customer/notifications` |
| **Agent** | `/agent`, `/agent/customers`, `/agent/explore`, `/agent/verify`, `/agent/performance` |
| **Operations** | `/ops` |
| **Super Admin** | `/admin`, `/admin/agents`, `/admin/operations`, `/admin/plans`, `/admin/audit-logs` |

---

## Local Setup

### Prerequisites
- Node.js 18+ and npm
- (Optional) Docker Desktop for local PostgreSQL

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/SANDIP29072007/SurakshaSetu.git
cd SurakshaSetu

# 2. Copy environment variables (never commit .env)
cp .env.example .env

# 3. Install dependencies
npm install

# 4. (Optional) Start PostgreSQL via Docker
docker compose up -d

# 5. Build all workspaces (shared, api, web)
npm run build

# 6. Start production servers (recommended for speed)
npm run start
```

For Windows, you can also run `run.bat` directly.

- **Web App:** `http://localhost:3000`
- **API Base:** `http://localhost:4000/api`
- **Health Check:** `http://localhost:4000/api/health`

For development mode with hot reload:
```bash
npm run dev
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in any provider credentials you want to enable:

- `DEMO_MODE=true` — enables sandbox adapters and demo OTP (`123456`).
- `AI_PROVIDER` — `sandbox` (default), `gemini`, or `openai` (with `AI_API_KEY` and `AI_MODEL`).
- `OCR_PROVIDER`, `WHATSAPP_PROVIDER`, `PAYMENT_PROVIDER`, `INSURANCE_PROVIDER` — default to `sandbox`.
- `DATABASE_URL` / `SUPABASE_*` — optional PostgreSQL & Supabase configuration.
- `JWT_SECRET` / `QR_SIGNING_SECRET` — set strong secrets in production.

---

## Demo Credentials (Sandbox Mode)

When `DEMO_MODE=true`, use OTP **`123456`** or select a role tab on `/login`:

| Role | Phone | Notes |
| --- | --- | --- |
| Customer | `+919876543210` | Ramesh Kumar (Hindi) |
| Customer | `+919876543211` | Priya Patel |
| Agent (Verified) | `+919811112222` | `AGT-UP-1042` / `SS-QR-RAJESH-1042` |
| Agent (Suspended) | `+919811113333` | `AGT-GJ-2088` / `SS-QR-VIKRAM-2088` |
| Operations Officer | `+919822224444` | Ananya Verma |
| Super Admin | `+919833335555` | Siddharth Rao |

---

## Tests

```bash
npm test
```

Runs unit and workflow tests across `@surakshasetu/shared`, `@surakshasetu/api`, and `@surakshasetu/web`.

---

## Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [Setup, Deployment & API Summary](docs/SETUP_AND_DEMO.md)
