# SurakshaSetu — Architecture & Security

```mermaid
flowchart LR
  User["Customer / Agent / Ops / Admin"] --> Web["Next.js App Router (apps/web)"]
  WA["WhatsApp User"] --> WASim["WhatsApp Simulator / Meta Webhook"]
  Web --> API["NestJS REST + Socket.IO (apps/api)"]
  WASim --> API
  API --> Shared["@surakshasetu/shared (Types & Health Score)"]
  API --> DB["PostgreSQL / Supabase + RLS"]
  API --> Adapters["Adapter Layer (Sandbox / Live)"]
  Adapters --> AI["AIProviderAdapter (LLM + RAG + Guardrails)"]
  Adapters --> OCR["OCRProviderAdapter (Death Cert Extractor)"]
  Adapters --> Ins["InsuranceProviderAdapter"]
  Adapters --> Pay["PaymentProviderAdapter"]
```

## Security & Compliance Controls
- **RBAC:** `JwtAuthGuard` + `RolesGuard` (`CUSTOMER`, `AGENT`, `OPS`, `ADMIN`)
- **Agent Isolation:** Agents only access customers linked to their `agentId`; personal customer documents are never exposed to agents.
- **Anti-Tamper QR:** Server-side HMAC signature + live registry status check (`/api/agents/verify/:tokenOrCode`).
- **AI Guardrails:** Educational illustrations only; escalates guarantee/dispute queries; AI never approves or rejects claims.
- **Audit Trail:** All logins, agent verifications, status changes, applications, and claim reviews are logged.

