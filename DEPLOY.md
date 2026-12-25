# Deployment guide — Nodex Link Studio

Plain-language steps to deploy on Vercel + Supabase.

## 1. Create a Supabase project

- Go to [supabase.com](https://supabase.com), create a project, and note the project URL.
- In Supabase, go to **Settings > API** and copy:
  - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
  - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret — never put it in the browser)

## 2. Set up the database

- In Supabase, go to the **SQL Editor**.
- Paste the contents of `supabase/migrations/001_initial.sql` and run it.
- This creates all tables and turns on row-level security (RLS) on every table.

## 3. Create an admin account

- In Supabase, go to **Authentication > Users** and add a user with your email and a password.
- That account is the only admin who can log in to the studio.
- Clients never log in — they use the private questionnaire link (`/order/{token}`).

## 4. Connect to Vercel

- Push this repo to GitHub.
- In Vercel, **Add New Project** and import the repo.
- Framework preset: Next.js.
- Add these environment variables (match your `.env.example`):

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | from Supabase Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | from Supabase Settings > API |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role secret (server only) |
| `NEXT_PUBLIC_APP_URL` | your Vercel domain, e.g. `https://your-app.vercel.app` |
| `TOKEN_EXPIRY_DAYS` | order link expiry in days (default `7`) |

- Deploy.

## 5. Test it

- Open your Vercel URL and sign in with the admin account you created.
- Create an order (**Orders > New order**), copy the `/order/{token}` link, and fill in the questionnaire as a client would.
- Come back to the studio, open the order, edit the design, and **Publish**.
- Visit `/{username}` to see the public page, and `/c/{code}` for the card link.

## Laptop worker (design generation)

The worker runs on your laptop, not on Vercel:

```bash
cd worker
npm install
cp .env.example .env   # add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
npm start
```

It claims queued generation jobs and produces designs. The OpenCode integration in `worker/generator.ts` is currently a stub — replace it with a real OpenCode headless call (check the current OpenCode docs) behind the same `generateDesign()` interface.

## Security checklist

- Row-level security is enabled on every table; only authenticated admins can write.
- Public pages (`/{username}`, `/c/{code}`) are readable by anyone; order submission is gated by the secret order token.
- Custom CSS/HTML is sanitized on the server (no scripts, event handlers, iframes, forms, unsafe URLs) and scoped to the page.
- Real phone numbers/emails/addresses are sent to the generator as placeholders, never real PII.
- The Supabase `service_role` key is used only by the laptop worker, never in the browser or in OpenCode.
- Hidden contact details never appear in the public page source or the vCard.

## Mobile testing

The public page and questionnaire are mobile-first. Open your deployed site on a phone (or use Chrome DevTools device toolbar) and check:
- The questionnaire flows step-by-step on a narrow screen.
- The public contact page is readable and tappable on a small screen.
- The vCard download works.

## Not in version 1

Client login/review, online payments, automatic NFC writing.
