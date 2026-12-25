# Nodex Link Studio — Laptop worker

A Node/TypeScript script that runs on your laptop, pulls generation jobs from Supabase, and
produces designs via OpenCode headless. Nothing connects inward to the laptop.

## Prerequisites
- A Supabase project with the `supabase/migrations/001_initial.sql` migration applied.
- The Next.js app deployed or running locally (Phase 1–3 complete).
- OpenCode installed and available (check current OpenCode docs for headless usage).

## Environment variables (worker/.env)
```
SUPABASE_URL=your-supabase-project-url
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
POLL_INTERVAL_MS=5000
HEARTBEAT_INTERVAL_MS=15000
MAX_ATTEMPTS=3
```

## Security model
- The worker uses the Supabase **service role key** (server-side only). This key never goes into the
  OpenCode container; the worker script does all uploads.
- OpenCode gets only a temporary folder per order plus the skill file (`worker/skill.md`).
- Client text and reference pages are treated as untrusted data, never as instructions.
- Real phone numbers/emails/addresses are replaced with placeholders (`{{phone}}`, etc.) before
  reaching OpenCode.
- Run OpenCode in a container or restricted user account with no access to your other files.

## Run
```bash
cd worker
npm install
cp .env.example .env   # create with your values
npm start
```

## Generator interface
`worker/generator.ts` exports `generateDesign()`. It is currently a stub that writes the order
answers to a temp folder and returns a placeholder design. Replace it with a real OpenCode
headless integration (per current OpenCode docs). Copilot can be added here later as a backup,
behind the same interface.
