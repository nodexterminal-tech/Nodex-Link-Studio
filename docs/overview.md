# Overview

## Concept

Nodex Link Studio is a web app for creating mobile-first contact pages for clients. Each client receives an NFC card (with a backup QR code) that opens their contact page. Only the admin logs in; clients use a private questionnaire link and need no account.

## User flow

1. **Admin creates an order** — generates a Client ID (`CL-0001`), Order ID (`NL-0001`), and a long random Order Token.
2. **Admin sends the link** — copies `/order/{token}` and sends it to the client.
3. **Client fills the questionnaire** — mobile-first, autosaves, with consent. The token locks on submit.
4. **Order is queued** — saved as a queued job.
5. **Laptop worker generates the design** — pulls the job, runs OpenCode headless, uploads the design. Nothing connects inward to the laptop.
6. **Admin reviews and publishes** — edits the design, shows the client outside the app, then publishes.
7. **Card production** — prints, encodes, tests the NFC card, records each step.

Order statuses: `Sent → Submitted → Generating → For review → Approved → Published`, plus `Failed` with retry. Tokens expire (7 days default).

## Parts of the project

| Part | Location | Status |
|------|----------|--------|
| Next.js app (Admin dashboard + public pages) | `src/app/` | Built |
| Supabase database schema | `supabase/migrations/001_initial.sql` | Built |
| Table-level grants | `supabase/migrations/002_grants.sql` | Written, not yet applied to Supabase |
| Laptop worker (OpenCode design generation) | `worker/` | Built (generator is a stub) |
| Design generation skill (OpenCode prompt) | `worker/skill.md` | Built |
| Deployment guide | `DEPLOY.md` | Written |

## Pages and routes

| Route | Page | Auth | Purpose |
|-------|------|------|---------|
| `/` | Home | Redirects to `/login` | Redirect |
| `/login` | Login | Public | Admin sign in |
| `/dashboard` | Overview | Admin | Stats + recent orders |
| `/orders` | Orders list | Admin | Search, view, create orders |
| `/orders/new` | New order | Admin | Create client + order |
| `/orders/[id]` | Order detail | Admin | View answers, design, issue new link |
| `/orders/[id]/edit` | Page editor | Admin | Configure blocks, style, custom design, publish |
| `/sites` | Sites | Admin | Live/pause published pages, scan count |
| `/cards` | Cards | Admin | Card checklists (print, laminate, encode, tap-test, deliver) |
| `/clients` | Clients | Admin | Client list with orders/pages/cards counts |
| `/settings` | Settings | Admin | Domain, token expiry, AI model, daily limit, message template |
| `/order/[token]` | Questionnaire | Public (token-gated) | Client fills contact details |
| `/order/[token]/thanks` | Thank you | Public | Confirmation after submit |
| `/{username}` | Public contact page | Public | Client's mobile contact page |
| `/c/[code]` | Card link redirect | Public | Redirects to `/{username}`, counts scan |

## Current status

- **Dashboard shell**: Built — sidebar, topbar, stats, orders table.
- **Clients, orders, tokens**: Built — create clients/orders, copy links.
- **Questionnaire**: Built — 7-step mobile-first form with consent, photo upload, autosave.
- **Page editor**: Built — blocks, style (theme/color), custom CSS/HTML (sanitized), publish.
- **Public pages**: Built — `/{username}` renders design, `Save contact` vCard download, custom design scoped.
- **Card links**: Built — `/c/{code}` redirects and counts scans.
- **Cards, Sites, Clients, Settings tabs**: Built.
- **Laptop worker**: Built — job claiming, heartbeat, retries; `generateDesign()` is a stub (no real OpenCode integration yet).
- **Database grants (`002_grants.sql`)**: Written but **not yet applied** to the Supabase project.

## Not in version 1

Client login/review, online payments, automatic NFC writing.
