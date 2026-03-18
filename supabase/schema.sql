-- ============================================================
-- Studio PM — Supabase Schema
-- Run this entire file in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── PROJECTS ────────────────────────────────────────────────
create table public.projects (
  id           uuid primary key default uuid_generate_v4(),
  owner_id     uuid references auth.users(id) on delete cascade not null,
  name         text not null,
  category     text not null default 'film',
  subtype      text,
  status       text not null default 'development',
  description  text,
  ai_status    text,
  sort_order   integer not null default 0,
  is_shared    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ── TASKS ────────────────────────────────────────────────────
create table public.tasks (
  id           uuid primary key default uuid_generate_v4(),
  project_id   uuid references public.projects(id) on delete cascade not null,
  text         text not null,
  area         text not null default 'Administration',
  priority     text not null default 'medium',
  completed    boolean not null default false,
  deadline     date,
  tags         text[] not null default '{}',
  notes        text not null default '',
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ── PROJECT MEMBERS (for shared projects) ───────────────────
create table public.project_members (
  id          uuid primary key default uuid_generate_v4(),
  project_id  uuid references public.projects(id) on delete cascade not null,
  user_id     uuid references auth.users(id) on delete cascade not null,
  role        text not null default 'member', -- 'owner' | 'editor' | 'member'
  invited_by  uuid references auth.users(id),
  created_at  timestamptz not null default now(),
  unique(project_id, user_id)
);

-- ── ROW LEVEL SECURITY ───────────────────────────────────────
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.project_members enable row level security;

-- Projects: owner can do everything
create policy "owners can manage their projects"
  on public.projects for all
  using (owner_id = auth.uid());

-- Projects: members can view shared projects
create policy "members can view shared projects"
  on public.projects for select
  using (
    is_shared = true and
    exists (
      select 1 from public.project_members
      where project_id = projects.id and user_id = auth.uid()
    )
  );

-- Projects: members can update shared projects (not delete)
create policy "members can update shared projects"
  on public.projects for update
  using (
    is_shared = true and
    exists (
      select 1 from public.project_members
      where project_id = projects.id and user_id = auth.uid()
        and role in ('editor', 'owner')
    )
  );

-- Tasks: access follows project access
create policy "task access follows project"
  on public.tasks for all
  using (
    exists (
      select 1 from public.projects p
      where p.id = tasks.project_id
        and (
          p.owner_id = auth.uid()
          or (
            p.is_shared = true and
            exists (
              select 1 from public.project_members pm
              where pm.project_id = p.id and pm.user_id = auth.uid()
            )
          )
        )
    )
  );

-- Project members: owners manage, members can see
create policy "owners manage members"
  on public.project_members for all
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_members.project_id and p.owner_id = auth.uid()
    )
  );

-- Members can see ALL members of any shared project they belong to
-- (needed to show collaborator avatars in the UI)
create policy "members can see fellow members"
  on public.project_members for select
  using (
    exists (
      select 1 from public.project_members pm2
      where pm2.project_id = project_members.project_id
        and pm2.user_id = auth.uid()
    )
  );

-- ── UPDATED_AT TRIGGER ───────────────────────────────────────
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger projects_updated_at before update on public.projects
  for each row execute function public.handle_updated_at();

create trigger tasks_updated_at before update on public.tasks
  for each row execute function public.handle_updated_at();

-- ── USER PROFILES (stores display name / avatar from Google) ─
create table public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url   text,
  updated_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "users can view any profile"
  on public.profiles for select using (true);

create policy "users can update own profile"
  on public.profiles for all using (id = auth.uid());

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
