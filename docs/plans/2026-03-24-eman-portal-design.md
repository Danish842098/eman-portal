# EMAN & Associates — E-2 Visa Case Management Platform

## Design Document

### Architecture

```
eman-portal/
├── client/                    # Vite + React + TypeScript
│   ├── src/
│   │   ├── components/        # Design system + shared components
│   │   ├── features/          # portal/, firm/, auth/
│   │   ├── hooks/             # React Query hooks, custom hooks
│   │   ├── lib/               # API client, utils
│   │   ├── stores/            # Zustand stores
│   │   └── types/             # Shared TS types
│   └── index.html
├── server/                    # Express + Drizzle
│   ├── src/
│   │   ├── db/                # Drizzle schema, migrations, seed
│   │   ├── routes/            # Express route handlers
│   │   ├── middleware/        # Auth, validation, error handling
│   │   └── index.ts           # Server entry
│   └── drizzle.config.ts
├── shared/                    # Shared types between client/server
└── package.json               # Workspace root
```

### Tech Stack
- **Frontend**: React 18 + TypeScript + Vite + React Router v6
- **Styling**: Tailwind CSS
- **State**: Zustand + React Query (TanStack Query)
- **Backend**: Express + Drizzle ORM + PostgreSQL
- **Validation**: Zod
- **Auth**: Session-based mock auth with role switching
- **Icons**: Lucide React
- **Charts**: Recharts
- **Date**: date-fns

### Database: 9 tables
profiles, cases, workstreams, tasks, documents, messages, timeline_events, intake_submissions, deadlines

### Key Decisions
1. Mock auth with role switcher (no real auth in v1)
2. Express REST API (not tRPC) for OpenAPI compatibility
3. Drizzle ORM for type-safe queries
4. React Query for server state, Zustand for UI state only
5. Feature-based folder structure for frontend
6. Email notifications stubbed (console.log)
7. No PDF preview, TipTap, or file upload in v1 — UI placeholders only
