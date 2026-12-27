# SurakshaSetu — Local Setup, Deployment & Demo Credentials

## 1. Local Setup

```bash
# 1. Copy environment variables
cp .env.example .env

# 2. Install dependencies
npm install

# 3. (Optional) Start PostgreSQL via Docker with auto-migrations
docker compose up -d

# 4. Build shared package and start API + Web
npm run build --workspace=@surakshasetu/shared
npm run dev
```

- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:4000/api`
- **Health Check:** `http://localhost:4000/api/health`

## 2. Demo Credentials (Sandbox Mode)
In sandbox mode (`DEMO_MODE=true`), OTP for any phone is **`123456`**, or use 1-click Demo Role Login on `/login`:
- **Customer:** `+919876543210` (Ramesh Kumar, Hindi)
- **Agent (Verified):** `+919811112222` (`AGT-UP-1042` / `SS-QR-RAJESH-1042`)
- **Agent (Suspended):** `AGT-GJ-2088` / `SS-QR-VIKRAM-2088`
- **Operations Officer:** `+919822224444` (Ananya Verma)
- **Super Admin:** `+919833335555` (Siddharth Rao)

## 3. API Endpoints Summary
- `POST /api/auth/otp/request`, `POST /api/auth/otp/verify`, `POST /api/auth/demo-login`
- `POST /api/ai/chat`, `GET /api/ai/kb`
- `GET /api/agents/verify/:tokenOrCode`, `PATCH /api/agents/:id/status`, `POST /api/agents/fraud-report`
- `GET /api/products`, `GET /api/products/applications`, `POST /api/products/applications`
- `GET /api/policies`, `POST /api/policies/:id/pay-sandbox`, `GET /api/policies/notifications`
- `POST /api/claims/ocr-extract`, `GET /api/claims`, `POST /api/claims`, `PATCH /api/claims/:id/review`
- `GET/POST /api/whatsapp/webhook`, `POST /api/whatsapp/simulate`
- `GET /api/portals/agent/customers`, `GET /api/portals/ops/overview`, `GET /api/portals/admin/overview`

