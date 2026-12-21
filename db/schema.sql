-- Run with: npm run db:setup. Safe to run again.
create table if not exists reports (
  id text primary key,
  lines jsonb not null,
  created_at timestamptz not null default now()
);

-- Contact details live apart from reports, so the public page never reads them.
create table if not exists leads (
  id bigint generated always as identity primary key,
  report_id text not null references reports (id),
  wants text not null check (wants in ('report', 'price-alert')),
  email text not null,
  company text,
  role text,
  monthly_spend text,
  created_at timestamptz not null default now()
);

-- How often something was used in one hour or day. Visitors are stored as a hash.
create table if not exists usage_counts (
  key text not null,
  period text not null,
  count integer not null,
  expires_at timestamptz not null,
  primary key (key, period)
);

-- For price alerts: the lowest bill we last found, and the secret in the link that stops the emails.
alter table leads add column if not exists lowest_bill double precision;
alter table leads add column if not exists stop_key uuid not null default gen_random_uuid();
