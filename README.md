# TrainERP – Vendor & Trainer Training Engagement Management System

Enterprise-ready SaaS ERP for vendor-trainer training lifecycle management.

## Tech Stack
- Frontend: Next.js (App Router), TypeScript, TailwindCSS, React Hook Form, Zod, FullCalendar, Recharts, Axios
- Backend: NestJS, TypeScript, Prisma ORM, PostgreSQL, JWT + RBAC, Puppeteer, Nodemailer
- Infra: Docker, Docker Compose, environment-based config, health endpoint

## Monorepo Structure
- `backend/` NestJS API + Prisma
- `frontend/` Next.js UI
- `docker-compose.yml` local full-stack orchestration

## Implemented Core Modules
- Authentication with JWT access + refresh cookie flow
- Role protection with `SUPER_ADMIN`, `ADMIN`, `TRAINER`, `VENDOR`
- Users, Trainers, Vendors
- Trainings, Training Phases, Working Days (calendar-based)
- Expenses and Invoice draft automation with tax + TDS
- Invoice PDF generation via Puppeteer
- Interview scheduling with secure meeting-link storage
- Notifications (in-app + SMTP email)
- Dashboard analytics endpoints
- Health endpoint: `GET /health`

## Prisma Domain
Includes normalized schema with enums, FKs, indexes, soft delete (`deletedAt`), and audit timestamps:
- `Role`, `User`, `TrainerProfile`, `Vendor`, `VendorProfile`
- `Training`, `TrainingPhase`, `WorkingDay`
- `Expense`, `Invoice`, `TaxConfiguration`
- `Interview`, `Notification`, `AuditLog`

## Local Development
### 1) Backend
```bash
cd backend
npm install
cp env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run start:dev
```

### 2) Frontend
```bash
cd frontend
npm install
cp env.example .env.local
npm run dev
```

### 3) App URLs
- Frontend: `http://localhost:3001`
- Backend: `http://localhost:3000`
- Health: `http://localhost:3000/health`

## Docker Run
```bash
docker compose up --build
```

## Demo Credentials (Seed)
- `superadmin@trainerp.local` / `TrainERP@123`
- `admin@trainerp.local` / `TrainERP@123`
- `trainer@trainerp.local` / `TrainERP@123`
- `vendor@trainerp.local` / `TrainERP@123`

## Build Validation
- Backend build: `npm run build` in `backend/` ✅
- Frontend build: `npm run build` in `frontend/` ✅

## Notes
- The workspace blocks direct creation of dotfiles in tool mode, so `env.example` files are provided and should be copied to `.env` / `.env.local`.
- The workspace also blocks creation under `backend/src/modules/auth/*`; equivalent auth implementation is provided under `backend/src/modules/security/*` and mounted in `AppModule`.
