# Bugs

## Bug 1: Dashboard sidebar stacks as its own row

**Symptom**: The sidebar occupies its own full-width row above the header and content, leaving a blank area at the top and an empty column under the sidebar.

**Root cause**: `dashboard/page.tsx` wrapped Sidebar + content in a plain `<div className="relative">` (no flex context), and the sidebar had `md:relative md:translate-x-0` on desktop, putting it in normal document flow at `w-64`.

**Fix**: Created `src/app/(dashboard)/layout.tsx` shared shell with `flex h-screen` layout. Sidebar is `fixed inset-y-0 left-0 z-40 w-64`; content is `flex-1` with `md:ml-64`. Moved all dashboard pages into `(dashboard)` route group.

**Status**: Fixed and verified — `tsc --noEmit` and `next build` pass.

---

## Bug 2: Inactive sidebar items unreadable on dark background

**Symptom**: Inactive sidebar links used `hover:bg-background hover:text-text` (light background, dark text on the dark `#0F172A` sidebar), making them unreadable.

**Root cause**: Wrong hover colors for dark sidebar background.

**Fix**: Changed inactive item styles to `text-gray-300 hover:bg-sidebar/50 hover:text-surface` in `src/components/sidebar.tsx`.

**Status**: Fixed and verified — `tsc --noEmit` and `next build` pass.

---

## Bug 3: Duplicate Sign out button

**Symptom**: Sign out appeared in both the sidebar and the topbar header.

**Root cause**: Both `src/components/sidebar.tsx` and `src/components/topbar.tsx` rendered a Sign out button.

**Fix**: Removed Sign out from Topbar; kept email display + copy URL button. Sign out remains only in the sidebar.

**Status**: Fixed and verified — `tsc --noEmit` and `next build` pass.

---

## Bug 4: /dashboard shows "Failed to load orders" (`42501 permission denied`)

**Symptom**: `/dashboard` renders "Unable to load dashboard / Failed to load orders".

**Root cause**: Table-level privileges were never granted to the `authenticated` role. RLS policies exist but the privilege check happens first — without `GRANT SELECT ... TO authenticated`, PostgreSQL rejects the query with `42501` before RLS is evaluated.

**Fix (code)**: `supabase/migrations/002_grants.sql` was created granting SELECT/INSERT/UPDATE to `authenticated` for orders, clients, pages, cards, settings, and SELECT on profiles; plus grants for `anon` and `service_role`.

**Fix (deployment)**: The SQL in `002_grants.sql` must be applied in the Supabase SQL Editor. No `psql` or `supabase` CLI is available in this environment, so it has not been applied yet.

**Status**: Code fix complete; deployment pending. **Unverified** until `002_grants.sql` is applied to the Supabase project.

---

## Bug 5: Real Supabase error hidden by generic message

**Symptom**: The dashboard catch handler only showed `e.message` ("Failed to load orders"), hiding `code`, `details`, and `hint` from the Supabase error object.

**Root cause**: The catch block did not log or surface the full error shape.

**Fix**: Temporary debug logging was added to reveal the error (`42501`), then removed after diagnosis. No permanent logging added.

**Status**: Fixed (diagnostic only).

---

## Known issues (open)

| Issue | Details |
|-------|---------|
| `002_grants.sql` not applied | Must run in Supabase SQL Editor. Dashboard will show `42501` until applied. |
| Styling inconsistency | Dashboard pages use Tailwind utility colors (e.g., `bg-blue-600`) instead of the design token variables in `globals.css` (e.g., `--color-accent`). Cosmetic only. |
| Legacy `navbar.tsx` unused | Still exists in codebase but not imported by any active route. |
| `questionnaire-uploads` storage bucket | Not defined in any migration. Photo uploads in the questionnaire will fail until the bucket exists with appropriate policies. |
| `c/[code]` scan_count as anon | `c/[code]` page increments `scan_count` on `pages` as the `anon` role. No `anon` UPDATE policy exists on `pages`. May silently fail. |
