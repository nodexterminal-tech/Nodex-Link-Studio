# Architecture

## Tech stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | Next.js 16.5.3 (App Router, Turbopack) | `src/app/` |
| UI | React 19.3.1, Tailwind CSS 4.3.3 | Custom design tokens in `globals.css` |
| Backend / BaaS | Supabase | Auth, database, storage, RLS |
| Language | TypeScript 5 | Strict mode |
| Forms | react-hook-form + zod | Used in questionnaire |
| Icons | lucide-react | |
| Worker | Node/TypeScript + tsx | `worker/`, runs on laptop |
| Deployment | Vercel + Supabase | See `DEPLOY.md` |

## Folder structure

```
src/
  app/
    layout.tsx              # Root layout (Inter font, globals.css, Providers)
    page.tsx                # Home — redirects to /login
    login/page.tsx          # Admin sign in
    middleware.ts           # Auth middleware — redirects unauthenticated to /login
    (dashboard)/            # Route group — all dashboard pages share shell
      layout.tsx            # Sidebar + Topbar shell, mobile off-canvas sidebar
      dashboard/page.tsx    # Overview — stats + recent orders
      orders/page.tsx       # Orders list — search, view, create
      orders/new/page.tsx   # New order — create client + order
      orders/[id]/page.tsx  # Order detail — answers, design, issue new link
      orders/[id]/edit/page.tsx # Page editor — blocks, style, custom design, publish
      sites/page.tsx        # Sites — live/pause, scan count
      cards/page.tsx        # Cards — checklists, QR/card link
      clients/page.tsx      # Clients — orders/pages/cards counts
      settings/page.tsx     # Settings — domain, token expiry, AI model, etc.
    order/[token]/page.tsx  # Client questionnaire (7 steps, public, token-gated)
    order/[token]/thanks/page.tsx # Thank you after submit
    [username]/page.tsx     # Public contact page (server-rendered)
    c/[code]/page.tsx       # Card link redirect + scan count
  components/
    button.tsx              # Reusable button (primary/secondary/ghost/danger)
    input.tsx               # Reusable input with label + error
    sidebar.tsx             # Dashboard navigation sidebar
    topbar.tsx              # Dashboard header (email, copy URL)
    navbar.tsx              # Legacy top nav (no longer used by dashboard)
    providers.tsx           # Empty provider wrapper
    vcard.tsx               # Client-side vCard download
  lib/
    supabase/
      client.ts             # Browser Supabase client (anon key)
      server.ts             # Server Supabase client (anon key, cookies)
      index.ts              # Re-exports
    sanitize.ts             # CSS/HTML sanitizer for custom design
  types/
    database.ts             # Tables/Insert/Update helper types
    database-generated.ts   # Supabase-generated TypeScript types
worker/
  index.ts                  # Job claim → generate → update order → finish
  generator.ts              # generateDesign() stub (placeholder design)
  skill.md                  # OpenCode generation instructions
  package.json
  tsconfig.json
supabase/
  migrations/
    001_initial.sql         # Tables, indexes, RLS policies
    002_grants.sql          # Table-level privileges (not yet applied)
```

## Routes

### Public routes (no auth)
- `/` → redirects to `/login`
- `/login` → admin sign in
- `/order/{token}` → client questionnaire (public, token-gated)
- `/order/{token}/thanks` → confirmation page
- `/{username}` → public contact page
- `/c/{code}` → card link redirect (increments scan count)

### Admin routes (auth required via middleware)
- `/dashboard`, `/orders`, `/orders/new`, `/orders/[id]`, `/orders/[id]/edit`
- `/sites`, `/cards`, `/clients`, `/settings`

All admin routes are grouped under `src/app/(dashboard)/` and share `src/app/(dashboard)/layout.tsx` (sidebar + topbar).

## Data model

All tables in `public` schema with Row Level Security enabled.

| Table | Key columns | Purpose |
|-------|------------|---------|
| `profiles` | id (→ auth.users), email, full_name, role | Admin accounts |
| `clients` | id, client_id (`CL-0001`), name, contact (jsonb) | Client contact details |
| `orders` | id, order_id (`NL-0001`), client_id, status, token, token_expires_at, answers (jsonb), design (jsonb), settings (jsonb), custom_design (jsonb) | Order lifecycle |
| `pages` | id, order_id, username, live, scan_count | Published contact pages |
| `cards` | id, page_id, card_id (`NL-0001-01`), finish, printed, laminated, encoded, tap_tested, delivered, qr_code_url | Physical card records |
| `jobs` | id, order_id, status, attempts, max_attempts, claimed_at, heartbeat, error | Worker generation jobs |
| `settings` | id, domain, token_expiry_days, ai_model, daily_limit, message_template | App settings (singleton row) |

Order statuses: `Sent`, `Submitted`, `Generating`, `For review`, `Approved`, `Published`, `Failed`.

## Authentication

- Supabase Auth (email/password) is the only auth method.
- Middleware (`src/middleware.ts`) checks for a session on every route; redirects unauthenticated users to `/login`.
- Only authenticated users can access admin routes (`/(dashboard)/*`).
- RLS policies restrict table access:
  - `authenticated`: full access to orders, clients, pages, cards, settings (via policies `admins all *`)
  - `anon`: SELECT on orders (by token), pages (live=true), cards; UPDATE on orders (submit answers by token)
- Admin users are created in Supabase Authentication → Users. There is no self-registration in the app.

## Local setup

1. Copy `.env.example` to `.env.local` and fill in Supabase values.
2. Create a Supabase project.
3. Run `supabase/migrations/001_initial.sql` in the Supabase SQL Editor.
4. Apply `supabase/migrations/002_grants.sql` (not yet applied — required for the dashboard to load).
5. Create at least one admin user in Supabase Authentication → Users.
6. `npm install`
7. `npm run dev`
8. Open `http://localhost:3000` and sign in.

## Environment variable names (no values)

| Variable | Where used | Description |
|----------|-----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Browser + server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser + server | Supabase anon (public) key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server + worker only | Supabase service role secret (never in browser) |
| `NEXT_PUBLIC_APP_URL` | App + worker | Public URL of the app |
| `TOKEN_EXPIRY_DAYS` | App (new order) | Order link expiry in days (default `7`) |

Worker-only variables (in `worker/.env`):
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `POLL_INTERVAL_MS`, `HEARTBEAT_INTERVAL_MS`, `MAX_ATTEMPTS`

## Design generation flow (planned, partially built)

The laptop worker (`worker/index.ts`) claims queued jobs, calls `generateDesign()` (currently a stub in `worker/generator.ts`), and persists the result to the order's `design`/`settings` columns with status `For review`. A real OpenCode headless integration is planned but not yet implemented behind the `generateDesign()` interface.

## Custom design sanitization

`src/lib/sanitize.ts` strips scripts, event handlers, iframes, forms, unsafe URLs from custom CSS/HTML, and scopes CSS to a page-specific class. Applied server-side in `src/app/[username]/page.tsx`.
