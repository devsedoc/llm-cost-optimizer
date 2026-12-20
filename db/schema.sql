-- Run with: npm run db:setup. Safe to run again.
create table if not exists reports (
  id text primary key,
  lines jsonb not null,
  created_at timestamptz not null default now()
);
