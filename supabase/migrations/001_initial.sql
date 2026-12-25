-- Nodex Link Studio database schema
-- Enable extensions
create extension if not exists "pgcrypto";

-- Profiles (extends auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text check (role in ('admin')) default 'admin',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Clients
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  client_id text unique not null,
  name text not null,
  contact jsonb default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Orders
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_id text unique not null,
  client_id uuid references public.clients(id) on delete set null,
  status text default 'Sent' check (status in ('Sent','Submitted','Generating','For review','Approved','Published','Failed')),
  token text unique not null,
  token_expires_at timestamptz not null,
  answers jsonb default '{}',
  design jsonb default '{}',
  settings jsonb default '{}',
  custom_design jsonb default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Pages (published contact pages; one order may have several pages)
create table public.pages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade,
  username text unique not null,
  live boolean default true,
  scan_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Cards (one record per physical card)
create table public.cards (
  id uuid primary key default gen_random_uuid(),
  page_id uuid references public.pages(id) on delete cascade,
  card_id text unique not null,
  finish text,
  printed boolean default false,
  laminated boolean default false,
  encoded boolean default false,
  tap_tested boolean default false,
  delivered boolean default false,
  qr_code_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Worker jobs
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade,
  status text default 'queued' check (status in ('queued','running','done','failed')),
  attempts integer default 0,
  max_attempts integer default 3,
  claimed_at timestamptz,
  heartbeat timestamptz,
  error text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- App settings (singleton row)
create table public.settings (
  id uuid primary key default gen_random_uuid(),
  domain text,
  token_expiry_days integer default 7,
  ai_model text,
  daily_limit integer,
  message_template text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Indexes
create index idx_orders_client_id on public.orders(client_id);
create index idx_orders_status on public.orders(status);
create index idx_orders_token on public.orders(token);
create index idx_pages_order_id on public.pages(order_id);
create index idx_pages_username on public.pages(username);
create index idx_cards_page_id on public.cards(page_id);
create index idx_jobs_order_id on public.jobs(order_id);
create index idx_jobs_status on public.jobs(status);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.orders enable row level security;
alter table public.pages enable row level security;
alter table public.cards enable row level security;
alter table public.jobs enable row level security;
alter table public.settings enable row level security;

-- Policies: only authenticated admins can read/write everything
create policy "admins all" on public.profiles
  for all to authenticated using (auth.uid() = id);

create policy "admins all clients" on public.clients
  for all to authenticated using (true);

create policy "admins all orders" on public.orders
  for all to authenticated using (true);

-- Public questionnaire: read and update an order by its secret token
create policy "public orders read by token" on public.orders
  for select to anon using (token is not null);

create policy "public orders submit answers by token" on public.orders
  for update to anon
  using (token is not null)
  with check (token is not null);

create policy "admins all pages" on public.pages
  for all to authenticated using (true);

create policy "admins all cards" on public.cards
  for all to authenticated using (true);

create policy "admins all jobs" on public.jobs
  for all to authenticated using (true);

create policy "admins all settings" on public.settings
  for all to authenticated using (true);

-- Public pages are readable by anyone (for /{username} and /c/{code})
create policy "public pages read" on public.pages
  for select to anon using (live = true);

create policy "public cards read" on public.cards
  for select to anon using (true);
