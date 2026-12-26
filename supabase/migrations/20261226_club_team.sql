-- House of Ideas — Club Team & Portfolio Schema
-- Run this script once in your Supabase SQL Editor (https://supabase.com/dashboard).
-- It creates the normalized tables, hierarchy constraints, RLS policies, and seeds
-- the 2026-2027 mandate, all 6 departments, and all 20 teams.

-- 1. Mandates / Seasons (flipping to a new year is just toggling is_current)
create table if not exists public.mandates (
  code        text primary key,              -- e.g. '2026-2027'
  label       text not null,                 -- e.g. '2026–2027'
  is_current  boolean not null default false,
  is_public   boolean not null default true,
  sort_order  int not null default 0
);

-- 2. Departments
create table if not exists public.departments (
  id          text primary key,              -- matches src/content/departments.ts IDs
  code        text not null unique,          -- SC, HR, ER, IT, MK, IN
  name        text not null,
  accent      text not null default '#FFD524',
  description text,
  sort_order  int not null default 0
);

-- 3. Teams inside each department
create table if not exists public.teams (
  id            text primary key,            -- globally unique slug, e.g. 'sc-research-and-development'
  department_id text not null references public.departments(id) on delete cascade,
  name          text not null,
  description   text,
  sort_order    int not null default 0,
  unique (id, department_id)
);

-- 4. People (public-only showcase fields; keep private HR data in a separate locked table if ever needed)
create table if not exists public.members (
  id            uuid primary key default gen_random_uuid(),
  full_name     text not null,
  photo_url     text,                        -- Cloudinary URL (auto-resized via src/lib/cld.ts)
  bio           text,
  linkedin_url  text,
  github_url    text,
  instagram_url text,
  is_public     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 5. Assignments (links a person to a role, department, team, and mandate)
-- Keeping assignments separate supports multi-role members, promotions, and archived mandates.
create table if not exists public.member_assignments (
  id            uuid primary key default gen_random_uuid(),
  member_id     uuid not null references public.members(id) on delete cascade,
  mandate_code  text not null references public.mandates(code) on delete cascade,
  role_level    text not null check (
    role_level in ('president', 'vice_president', 'department_manager', 'team_leader', 'member')
  ),
  role_title    text,                        -- optional custom label, e.g. 'Lead Backend Dev'
  department_id text references public.departments(id) on delete set null,
  team_id       text,
  is_active     boolean not null default true,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  -- Prevent linking a team to the wrong department
  foreign key (team_id, department_id) references public.teams(id, department_id) on delete set null,
  -- Enforce hierarchy scope cleanly
  check (
    (role_level in ('president', 'vice_president') and department_id is null and team_id is null)
    or (role_level = 'department_manager' and department_id is not null and team_id is null)
    or (role_level in ('team_leader', 'member') and department_id is not null and team_id is not null)
  )
);

create index if not exists idx_assignments_mandate on public.member_assignments(mandate_code);
create index if not exists idx_assignments_dept    on public.member_assignments(department_id);
create index if not exists idx_assignments_team    on public.member_assignments(team_id);

-- Auto-update updated_at on member edits
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_members_updated_at on public.members;
create trigger trg_members_updated_at
  before update on public.members
  for each row execute function public.touch_updated_at();

-- Row Level Security (public read-only for published rows; writes via Supabase Dashboard / future admin auth)
alter table public.mandates           enable row level security;
alter table public.departments        enable row level security;
alter table public.teams              enable row level security;
alter table public.members            enable row level security;
alter table public.member_assignments enable row level security;

drop policy if exists "Public read mandates" on public.mandates;
create policy "Public read mandates"
  on public.mandates for select using (is_public = true);

drop policy if exists "Public read departments" on public.departments;
create policy "Public read departments"
  on public.departments for select using (true);

drop policy if exists "Public read teams" on public.teams;
create policy "Public read teams"
  on public.teams for select using (true);

drop policy if exists "Public read public members" on public.members;
create policy "Public read public members"
  on public.members for select using (is_public = true);

drop policy if exists "Public read active assignments" on public.member_assignments;
create policy "Public read active assignments"
  on public.member_assignments for select using (
    is_active = true
    and exists (
      select 1 from public.mandates m
      where m.code = mandate_code and m.is_public = true
    )
    and exists (
      select 1 from public.members mb
      where mb.id = member_id and mb.is_public = true
    )
  );

-- Seed initial mandate
insert into public.mandates (code, label, is_current, is_public, sort_order)
values ('2026-2027', '2026–2027', true, true, 1)
on conflict (code) do update set
  label = excluded.label,
  is_current = excluded.is_current,
  is_public = excluded.is_public,
  sort_order = excluded.sort_order;

-- Seed the 6 departments
insert into public.departments (id, code, name, accent, sort_order) values
  ('secretariat',              'SC', 'Secretariat',              '#FF8C38', 1),
  ('human-resources',          'HR', 'Human Resources',          '#B58CFF', 2),
  ('external-relations',       'ER', 'External Relations',       '#FF5C6A', 3),
  ('information-technologies', 'IT', 'Information Technologies', '#4DA3FF', 4),
  ('marketing',                'MK', 'Marketing',                '#3ECF8E', 5),
  ('internal-activities',      'IN', 'Internal Activities',      '#FFD524', 6)
on conflict (id) do update set
  code = excluded.code,
  name = excluded.name,
  accent = excluded.accent,
  sort_order = excluded.sort_order;

-- Seed all 20 teams (globally unique IDs; SC and MK each have their own R&D team)
insert into public.teams (id, department_id, name, sort_order) values
  -- SC (Secretariat)
  ('sc-demands',                   'secretariat',              'Demands',                              1),
  ('sc-research-and-development',  'secretariat',              'Research and development',             2),
  ('sc-pv',                        'secretariat',              'PV',                                   3),
  -- HR (Human Resources)
  ('hr-evaluation',                'human-resources',          'Evaluation',                           1),
  ('hr-recruitments',              'human-resources',          'Recruitments',                         2),
  ('hr-rapport',                   'human-resources',          'Rapport',                              3),
  ('hr-planning',                  'human-resources',          'Planning',                             4),
  -- ER (External Relations)
  ('er-company-visits',            'external-relations',       'Company visits and exploration',       1),
  ('er-career-development',        'external-relations',       'Career development and opportunities', 2),
  ('er-sponsorship-partnership',   'external-relations',       'Sponsorship & partnership',            3),
  -- IT (Information Technologies)
  ('it-development',               'information-technologies', 'Development',                          1),
  ('it-database',                  'information-technologies', 'Database',                             2),
  ('it-research-and-creation',     'information-technologies', 'Research and Creation',                3),
  -- MK (Marketing)
  ('mk-social-media-managers',     'marketing',                'Social media managers',                1),
  ('mk-design',                    'marketing',                'Design',                               2),
  ('mk-production',                'marketing',                'Production',                           3),
  ('mk-research-and-development',  'marketing',                'Research and development',             4),
  -- IN (Internal Activities)
  ('in-edufan',                    'internal-activities',      'Edufan',                               1),
  ('in-trail-and-joy',             'internal-activities',      'Trail and joy',                        2),
  ('in-organizart',                'internal-activities',      'Organizart',                           3)
on conflict (id) do update set
  department_id = excluded.department_id,
  name = excluded.name,
  sort_order = excluded.sort_order;
