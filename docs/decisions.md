# Decisions

## Dashboard layout: route group `(dashboard)` with shared shell

**Decision**: All dashboard pages live under `src/app/(dashboard)/` and share `src/app/(dashboard)/layout.tsx` (sidebar + topbar). Public routes (`/login`, `/order/{token}`, `/{username}`, `/c/{code}`) are outside the group.

**Options considered**:
1. Put Sidebar + Topbar in root `layout.tsx` — would render on public pages too, which is wrong.
2. Duplicate Sidebar + Topbar on every dashboard page — high maintenance, inconsistent.
3. Route group `(dashboard)` — shared shell, URLs unchanged (`/dashboard`, `/orders`, etc.), public pages unaffected.

**Reason**: Option 3 keeps URLs stable while giving all dashboard pages a consistent shell. Public pages keep their own layouts.

## Sidebar positioning

**Decision**: Sidebar is `fixed inset-y-0 left-0 z-40 w-64` on desktop, off-canvas (`translate-x-full` hidden / `translate-x-0` open) on mobile with a backdrop overlay.

**Options considered**:
1. `md:relative` (sidebar in normal flow) — caused sidebar to stack as its own row, pushing content below.
2. `fixed` on desktop + off-canvas on mobile — sidebar always visible beside content, content offset by `md:ml-64`.

**Reason**: Option 2 fixes the stacking bug and gives a standard dashboard layout.

## Authentication

**Decision**: Supabase Auth (email/password only). Admin users created in Supabase Authentication → Users. No self-registration in the app.

**Options considered**:
1. Custom auth with own users table — more code, less secure.
2. Supabase Auth — built-in, integrates with RLS, minimal code.

**Reason**: Option 2 is the natural fit with Supabase and RLS.

## Row Level Security (RLS)

**Decision**: RLS enabled on every table. `authenticated` role gets full access via `admins all *` policies (using `true`). `anon` role gets limited access: SELECT on orders (by token), pages (live=true), cards; UPDATE on orders (submit answers by token).

**Options considered**:
1. Row-level isolation per user (e.g., `auth.uid() = user_id`) — would require `user_id` column on every table.
2. Single-admin model (all authenticated users see everything) — simpler, matches "Only I (the admin) log in" requirement.

**Reason**: Option 2 matches the spec's single-admin model. Multi-user isolation would be a future change.

## Table-level grants

**Decision**: `supabase/migrations/002_grants.sql` grants specific privileges per role rather than `GRANT ALL`.

| Role | Grants |
|------|--------|
| `authenticated` | SELECT/INSERT/UPDATE on orders, clients, pages, cards, settings; SELECT on profiles |
| `anon` | SELECT/UPDATE on orders (token-gated); SELECT on pages, cards |
| `service_role` | ALL on all tables (worker only, never in browser) |

**Options considered**:
1. `GRANT ALL ON ALL TABLES` to authenticated — over-permissive.
2. Specific privileges per role — least privilege.

**Reason**: Option 2 follows least-privilege security.

## Design generation: pluggable interface

**Decision**: `worker/generator.ts` exports `generateDesign()` with a pluggable interface. Currently a stub that writes order answers to a temp folder and returns a placeholder design.

**Options considered**:
1. Hard-code OpenCode headless directly in `worker/index.ts` — not swappable.
2. Interface with stub + replaceable implementation — Copilot can be added later as backup.

**Reason**: Option 2 allows swapping the generator (OpenCode → Copilot → other) without changing the worker logic.

## Custom design sanitization

**Decision**: Server-side sanitization in `src/lib/sanitize.ts` strips scripts, event handlers, iframes, forms, unsafe URLs from custom CSS/HTML, and scopes CSS to a page-specific class. Applied in `src/app/[username]/page.tsx`.

**Options considered**:
1. Client-side sanitization — insecure, can be bypassed.
2. Server-side sanitization — secure, runs before rendering.

**Reason**: Option 2 is the only secure choice for user-supplied code.

## vCard download

**Decision**: Client-side vCard generation and download (`src/components/vcard.tsx`). Only includes public (show=true) contacts.

**Reason**: Simple, no server round-trip needed. Hidden details never appear in the vCard.

## Worker runs on laptop, not server

**Decision**: The laptop worker (`worker/`) connects outbound to Supabase using the service role key. Nothing connects inward to the laptop. OpenCode runs in a container/restricted account.

**Reason**: Security — service role key never touches the browser or OpenCode container. The worker script does all uploads.
