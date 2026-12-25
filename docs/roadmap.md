# Roadmap

## Open items (priority order)

### P0 — Must fix before the dashboard works

| Item | Details |
|------|---------|
| Apply `supabase/migrations/002_grants.sql` | Must be run in Supabase SQL Editor. Without these table-level grants, the dashboard shows `42501 permission denied for table orders`. No CLI available in this environment — apply manually. |
| Create `questionnaire-uploads` storage bucket | Photo uploads in the questionnaire (`/order/[token]/page.tsx`) upload to a Supabase Storage bucket named `questionnaire-uploads`. No bucket or policies are defined in any migration. Create the bucket and set appropriate policies. |

### P1 — Should fix before v1 release

| Item | Details |
|------|---------|
| Fix `c/[code]` scan_count as anon | The card link redirect increments `scan_count` on `pages` as the `anon` role. No `anon` UPDATE policy exists on `pages`. May silently fail. |
| Styling consistency | Dashboard pages use Tailwind utility colors (e.g., `bg-blue-600`) instead of design token variables (`--color-accent`) from `globals.css`. Cosmetic only. |
| Remove or use `navbar.tsx` | Legacy top nav component exists but is not imported by any active route (dashboard uses sidebar + topbar). |

### P2 — Nice to have

| Item | Details |
|------|---------|
| Multi-user isolation | Current RLS policy on `orders` is `using (true)` — any authenticated user reads all orders. Spec says single admin, but multi-user isolation would need a `user_id` column + policy change. |
| Real OpenCode integration | `worker/generator.ts` `generateDesign()` is a stub. Replace with real OpenCode headless call per current OpenCode docs. |
| Custom design testing | Editor UI and server sanitizer exist but are not deeply tested. |
| Mobile testing | Public page and questionnaire are mobile-first but not tested on real devices. |

## Build phase status (per spec)

| Phase | Description | Status |
|-------|-------------|--------|
| 1 | Project setup, database, admin login, dashboard shell | ✅ Built |
| 2 | Clients, orders, tokens, questionnaire with consent and uploads | ✅ Built (grants not yet applied) |
| 3 | Blocks, editor, publishing, public pages, card links | ✅ Built |
| 4 | Laptop worker and OpenCode generation using page settings | ⚠️ Built (generator is stub) |
| 5 | Custom CSS, then custom HTML sections, with sanitizing | ✅ Built (not deeply tested) |
| 6 | Cards, Sites, Overview, Settings | ✅ Built |
| 7 | Security checks, mobile testing, deployment guide | ⚠️ Partially built (grants not applied, mobile not tested) |

## Not in version 1 (per spec)

- Client login or client review
- Online payments
- Automatic NFC writing

## Unanswered questions

| Question | Notes |
|----------|-------|
| Has `002_grants.sql` been applied to the production Supabase project? | Unknown — must verify |
| Does the `questionnaire-uploads` storage bucket exist? | Unknown — not in any migration |
| Are there any existing client orders in the database? | Unknown |
| What is the production Supabase project URL? | Unknown (not in code) |

## Next steps (priority order)

1. Apply `supabase/migrations/002_grants.sql` in Supabase SQL Editor.
2. Verify `http://localhost:3000/dashboard` loads without errors.
3. Create the `questionnaire-uploads` storage bucket with appropriate policies.
4. Fix `c/[code]` scan_count `anon` UPDATE permission on `pages`.
5. Run `npm run build` and `npx tsc --noEmit` to confirm no regressions.
6. Test mobile layout (sidebar toggle, backdrop overlay).
7. Address remaining P1/P2 items as time permits.
