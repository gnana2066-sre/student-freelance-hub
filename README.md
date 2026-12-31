# Student Freelance Hub

**Tagline:** *Learn. Prove. Work. Grow.*  
**An AI-Supported Student Opportunity Ecosystem**

A modern, full-stack web application connecting college students with freelance projects, local businesses/NGOs, and government-supported career opportunities across three integrated modules:

1. **Student Freelance Marketplace** — Searchable, filterable gigs across 8 categories, transparent rule-based skill matching (AI API–ready), proposals, deliverable uploads, application tracking, and client feedback.
2. **Local Business Connect** — Dedicated workspace where startups, small shops, and NGOs post tasks, inspect student portfolios, manage applications, track project progress, and configure planned milestones (tracking only; no real payment/escrow processing).
3. **GovConnect** — Government opportunity discovery hub (NCS, Skill India, Apprenticeship India, NATS, State Portals, Startup India, MSME/KVIC) with preliminary eligibility matching returning **Potentially Eligible**, **More Information Required**, or **Not Eligible**, mandatory disclaimers, and direct official links.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS v3, React Router v6, Lucide React, Recharts, Vite
- **Backend:** Node.js, Express.js, TypeScript, Zod validation, JWT authentication, scrypt password hashing, Helmet, CORS
- **Database:** PostgreSQL (`server/db/schema.sql` & `server/db/seed.sql`) with automatic **Demonstration Mode** fallback (persisted local JSON store at `server/data/demo-store.json`) when `DATABASE_URL` is not configured.

---

## Quick Start (Local Development)

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure environment variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
- **Demonstration Mode (default):** Leave `DATABASE_URL=` blank. The server automatically boots with persisted local JSON storage and clearly labelled sample data.
- **PostgreSQL Production Mode:** Set `DATABASE_URL=postgresql://user:pass@localhost:5432/student_freelance_hub` and run:
  ```bash
  psql "$DATABASE_URL" -f server/db/schema.sql
  psql "$DATABASE_URL" -f server/db/seed.sql
  ```

### 3. Run both backend & frontend
```bash
npm run dev
```
- **Frontend UI:** http://localhost:5173
- **Backend API:** http://localhost:5000/api/health

### 4. Production Build
```bash
npm run build
npm run start
```

### 5. Deploy to Vercel

This project includes [vercel.json](vercel.json) and a serverless Express handler at `api/index.mjs` so both the React frontend and `/api/*` backend deploy together as a single Vercel project:

1. Push this folder to a GitHub repository (`.gitignore` excludes `node_modules`, `.env`, and runtime data).
2. Import the repository at [vercel.com/new](https://vercel.com/new). Vercel automatically reads `vercel.json`.
3. Add **Environment Variables** in Vercel Project Settings:
   - `JWT_SECRET` — strong random secret (required in production)
   - `NODE_ENV` — `production`
   - `DATA_MODE` — `demo` (for quick demo using ephemeral `/tmp` storage) or `postgres` with `DATABASE_URL` (recommended for persistent production data)
4. Click **Deploy**.

> **Important Note on Persistence:** Vercel serverless functions have an ephemeral `/tmp` filesystem. In Demo Mode, sample edits persist only within a warm serverless instance and reset on cold starts. Connect a managed PostgreSQL database (e.g., Neon, Supabase, or Vercel Postgres) and wire the route handlers to `getPgPool()` for permanent storage.

---

## Preloaded Demo Accounts

Password for all demo accounts: **`Demo@1234`**

| Role | Email | Description |
| --- | --- | --- |
| **Student** | `aarav@student.demo` | Preloaded skills, applications, active/completed projects & public portfolio (`/p/aarav-kulkarni`) |
| **Business** | `brew@business.demo` | Filter & Crumb Cafe with posted projects and student applications |
| **Admin** | `admin@sfh.demo` | User management, project moderation, reports queue, GovConnect listings |

---

## Project Structure

```
student-freelance-hub/
├── .env.example
├── package.json
├── scripts/dev.mjs
├── server/
│   ├── db/
│   │   ├── schema.sql          # Full PostgreSQL schema (11 tables + indexes)
│   │   └── seed.sql            # PostgreSQL sample GovConnect seed records
│   └── src/
│       ├── config.ts
│       ├── index.ts            # Express API entry
│       ├── types.ts
│       ├── db/                 # PG pool & persisted demoStore.ts
│       ├── middleware/auth.ts  # JWT + RBAC guards
│       ├── services/
│       │   ├── authService.ts
│       │   ├── recommendationService.ts  # Pluggable rule-based / AI-ready matcher
│       │   └── eligibilityService.ts     # GovConnect preliminary evaluator
│       └── routes/             # auth, projects, applications, portfolio,
│                               # govOpportunities, profile, notifications, dashboard, admin
└── client/
    └── src/
        ├── context/            # AuthContext, ThemeContext (persisted), ToastContext
        ├── components/         # layout (AppShell, Footer), common, projects
        └── pages/              # Landing, Auth, Dashboard, Marketplace, ProjectDetails,
                                # LocalBusiness, GovConnect, GovOpportunityDetails,
                                # MyApplications, MyProjects, MyPortfolio, PublicPortfolio,
                                # Profile, Settings, Admin, AboutContactHelp
```

---

## Transparency & Production Notes

- **AI Recommendations:** Uses a transparent rule-based skill/interest/difficulty scoring engine (`server/src/services/recommendationService.ts`). Set `RECOMMENDATION_PROVIDER=ai-api` and `AI_API_KEY` when plugging in an LLM provider adapter.
- **Payments & Escrow:** Milestones are provided as a planned tracking feature only; no live payments are processed without integrating a payment gateway.
- **GovConnect Data:** All preloaded entries are clearly marked as sample references linking to official government portals. Administrators manage live notifications from the Admin Console.
- **Security:** Always set a strong random `JWT_SECRET` in production and serve behind HTTPS. Passwords are hashed using `crypto.scryptSync` with per-user random salts and constant-time verification.
