# EMAN & Associates — E-2 Visa Case Management Portal

Full-stack case management platform for E-2 Treaty Investor Visa law firm.

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: Express + Drizzle ORM + PostgreSQL
- **State**: Zustand + TanStack React Query
- **Auth**: Session-based mock auth (demo accounts)

## Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your PostgreSQL connection string
```

### 3. Create database

```bash
createdb eman_portal
```

### 4. Push schema

```bash
cd server && npx drizzle-kit push
```

### 5. Seed demo data

```bash
cd server && npx tsx src/db/seed.ts
```

### 6. Run development servers

```bash
npm run dev
```

This starts:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Demo Accounts

| Email | Role | Portal |
|---|---|---|
| attorney@emanlegal.com | Attorney | /firm/* |
| paralegal@emanlegal.com | Paralegal | /firm/* |
| david.chen@example.com | Client | /portal/* |

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| DATABASE_URL | PostgreSQL connection string | postgresql://localhost:5432/eman_portal |
| SESSION_SECRET | Express session secret | (change in production) |
| PORT | API server port | 3001 |
