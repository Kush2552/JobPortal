# JobPortal

A full-stack recruitment and hiring management platform built with **Next.js 16**, **NestJS**, **PostgreSQL**, **Prisma 7**, and a zero-cost **Python FastAPI** AI microservice.

## Tech Stack
- **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS v4
- **Backend:** NestJS, Prisma ORM v7 (`@prisma/adapter-pg`), Argon2id, JWT + HttpOnly Refresh Token Rotation
- **Database:** PostgreSQL 16
- **AI Microservice:** Python FastAPI, `pypdf`, `scikit-learn` (TF-IDF + Cosine Similarity)
- **Testing:** Vitest + Supertest E2E suite

## Key Features
- **Role-Based Access Control (RBAC):** Dedicated workspaces for **Candidates**, **Recruiters**, and **Admins**.
- **AI Resume Parser:** Automatically extracts text and technical skills from uploaded PDF/DOCX resumes.
- **AI Match Scoring & Skill Gap Analysis:** Ranks applicants (`0–100%`) against job descriptions and highlights matched skills.
- **End-to-End Hiring Pipeline:** Job posting, search & filtering, duplicate-protected applications, status updates, withdrawal, and interview scheduling.

## Quick Start (Local Development)

### 1. Start PostgreSQL
```bash
docker compose up -d
```

### 2. Start Backend API (`Port 4000`)
```bash
cd apps/api
npm install
npx prisma migrate deploy
npx tsx prisma/seed.ts
npm run start:dev
```

### 3. Start AI Service (`Port 8000`)
```bash
cd apps/ai-service
python -m venv venv
venv\Scripts\activate
pip install fastapi uvicorn pypdf scikit-learn pydantic
uvicorn main:app --reload --port 8000
```

### 4. Start Frontend (`Port 3000`)
```bash
cd apps/web
npm install
npm run dev
```

## Default Admin Credentials
- **Email:** `admin@jobportal.com`
- **Password:** `Admin@12345`

## Run Automated E2E Tests
```bash
cd apps/api
npm run test:e2e
``