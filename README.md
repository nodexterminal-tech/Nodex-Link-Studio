# Nodex Link Studio

Contact pages for clients. Each client gets an NFC card (with a backup QR code) that opens their page. Only the admin logs in; clients use a private questionnaire link and need no account.

## Stack

- Next.js with TypeScript, deployed on Vercel
- Supabase for admin login, database, file storage, and row-level security
- A laptop worker script (Node/TypeScript) that generates designs via OpenCode headless

## Getting started

1. Copy `.env.example` to `.env.local` and fill in your Supabase URL, anon key, and service role key.
2. Create a Supabase project and run the migration in `supabase/migrations/001_initial.sql` (via the Supabase SQL Editor).
3. Create at least one admin user in Supabase Authentication (Auth > Users). Their email/password is used to log in.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Run the dev server:

   ```bash
   npm run dev
   ```

6. Open `http://localhost:3000` and sign in with your admin account.

## Environment variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon (public) key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) |
| `NEXT_PUBLIC_APP_URL` | Public URL of the app (e.g. `https://your-app.vercel.app`) |
| `TOKEN_EXPIRY_DAYS` | Order link expiry in days (default `7`) |

## Database

Run `supabase/migrations/001_initial.sql` against your Supabase project. It creates:

- `profiles` — admin accounts linked to `auth.users`
- `clients` — client contact details
- `orders` — orders with status, token, and expiry
- `pages` — published contact pages (`/{username}`)
- `cards` — physical card records (`NL-0001-01`)
- `jobs` — generation jobs for the laptop worker

All tables have row-level security; only authenticated admins can write. Public pages are readable by anyone.

## Build phases (per BUILD.md)

1. Project setup, database, admin login, dashboard shell ✅
2. Clients, orders, tokens, questionnaire with consent and uploads
3. Block components, editor, publishing, public pages, card links
4. Laptop worker and OpenCode generation using page settings
5. Custom CSS, then custom HTML sections, with sanitizing
6. Cards, Sites, Overview, Settings
7. Security checks, mobile testing, deployment guide

## Deployment

- Connect the repo to Vercel and add the environment variables.
- Provision Supabase and run the migration.
- Set `NEXT_PUBLIC_APP_URL` to your Vercel domain.

## Not in version 1

Client login or client review, online payments, automatic NFC writing.
