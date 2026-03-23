# Architectural Decisions

## 1. Express + Drizzle ORM instead of Supabase
The original spec called for Supabase. Pivoted to Express + Drizzle ORM + PostgreSQL for full control over the API layer, easier local development, and no vendor lock-in. RLS logic is enforced in the Express middleware rather than database policies.

## 2. Session-based mock auth
Using express-session with demo login-by-email for v1. No password handling. A role switcher on the login page lets developers quickly test different perspectives. Production would use proper auth (OAuth, magic links, or passwords).

## 3. Monorepo with workspaces
Three packages: `client/`, `server/`, `shared/`. The shared package exports TypeScript types and constants used by both sides. This avoids type drift without introducing codegen complexity.

## 4. Feature-based frontend structure
Client portal (`features/portal/`) and firm dashboard (`features/firm/`) are completely separate feature folders. Shared UI components live in `components/ui/`. This keeps the two portals cleanly separated while sharing design system primitives.

## 5. Zustand for UI state, React Query for server state
React Query handles all API data fetching, caching, and invalidation. Zustand only manages local UI state (auth session). This avoids the "two sources of truth" problem.

## 6. Email notifications stubbed
Email triggers (Resend/SendGrid) are out of scope for v1. The architecture supports adding Edge Functions or a background job system later.

## 7. File uploads are UI-only in v1
Document upload UI is present (drag-and-drop area, upload buttons) but actual file storage is not wired up. Documents in the database reference placeholder file paths. In production, integrate with S3/Cloudflare R2/Supabase Storage.

## 8. Design system inspired by LegalBridge.ai
The UI follows patterns from LegalBridge.ai as a reference: dark navy sidebar, metric cards, status badge pills, table views with filters, and conversation-style messaging. Tailored for EMAN's specific E-2 visa workflow.
