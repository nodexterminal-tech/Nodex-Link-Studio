# Documentation

This folder documents the Nodex Link Studio project so that a new AI session (or developer) can understand the codebase and continue work without needing prior context.

## Index

| File | Purpose |
|------|---------|
| [README.md](./README.md) | This file — project overview and doc index |
| [overview.md](./overview.md) | Concept, user flow, project parts, current status |
| [architecture.md](./architecture.md) | Tech stack, folder structure, routes, data model, auth, local setup, env vars |
| [ui.md](./ui.md) | Pages, components, layout, styling conventions |
| [decisions.md](./decisions.md) | Major decisions, options considered, reasons |
| [bugs.md](./bugs.md) | Bugs: symptom, cause, fix, status |
| [hardware.md](./hardware.md) | NFC card, printing, encoding notes |
| [roadmap.md](./roadmap.md) | Open items, unanswered questions, next steps |
| [session-notes/2026-12-25.md](./session-notes/2026-12-25.md) | What happened in the most recent session |

## Source of truth

The code in `src/` is the source of truth. Where this documentation differs from the code, the code wins. Items marked **"planned"** exist in the spec or background but are not yet implemented in code.

## Related files outside docs/

- `README.md` — project README (deployment quickstart)
- `DEPLOY.md` — plain-language Vercel + Supabase deployment guide
- `supabase/migrations/001_initial.sql` — database schema + RLS policies
- `supabase/migrations/002_grants.sql` — table-level privileges (not yet applied to Supabase)
- `worker/` — laptop worker script (OpenCode design generation)
- `.env.example` — environment variable template (no secrets)
