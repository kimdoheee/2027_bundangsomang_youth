create extension if not exists pgcrypto;
create table if not exists children (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  class_name text default '',
  birthday date,
  memo text default '',
  created_at timestamptz default now()
);
create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references children(id) on delete cascade,
  date date not null,
  status text check (status in ('present','late','absent','early_leave')),
  memo text default '',
  updated_at timestamptz default now(),
  unique(child_id, date)
);
create table if not exists plan_items (
  date date primary key,
  season text default '',
  topic text default '',
  activity text default '',
  teacher text default '',
  supplies text default '',
  memo text default '',
  updated_at timestamptz default now()
);
-- 브라우저에서 직접 접근하지 않고 Vercel 서버 함수(service_role)만 접근합니다.
alter table children enable row level security;
alter table attendance enable row level security;
alter table plan_items enable row level security;
