-- Next Play Games — Task Board
-- Run this in the Supabase SQL editor (or via `supabase db push`).
-- Requires: Authentication -> Providers -> Anonymous sign-ins enabled.

-- ─────────────────────────────────────────────────────────────
-- Extensions
-- ─────────────────────────────────────────────────────────────
create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────────────────────
-- team_members
-- Lightweight roster so tasks can be assigned to someone.
-- ─────────────────────────────────────────────────────────────
create table if not exists public.team_members (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null,
  color      text not null default '#7c6cf6',
  created_at timestamptz not null default now()
);

alter table public.team_members enable row level security;

create policy "team_members: select own"
  on public.team_members for select
  using (auth.uid() = user_id);

create policy "team_members: insert own"
  on public.team_members for insert
  with check (auth.uid() = user_id);

create policy "team_members: update own"
  on public.team_members for update
  using (auth.uid() = user_id);

create policy "team_members: delete own"
  on public.team_members for delete
  using (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- tasks
-- ─────────────────────────────────────────────────────────────
create table if not exists public.tasks (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  description  text,
  status       text not null default 'todo'
               check (status in ('todo', 'in_progress', 'in_review', 'done')),
  priority     text not null default 'normal'
               check (priority in ('low', 'normal', 'high')),
  due_date     date,
  assignee_id  uuid references public.team_members (id) on delete set null,
  user_id      uuid not null references auth.users (id) on delete cascade,
  created_at   timestamptz not null default now()
);

create index if not exists tasks_user_id_idx on public.tasks (user_id);
create index if not exists tasks_status_idx on public.tasks (status);

alter table public.tasks enable row level security;

create policy "tasks: select own"
  on public.tasks for select
  using (auth.uid() = user_id);

create policy "tasks: insert own"
  on public.tasks for insert
  with check (auth.uid() = user_id);

create policy "tasks: update own"
  on public.tasks for update
  using (auth.uid() = user_id);

create policy "tasks: delete own"
  on public.tasks for delete
  using (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- comments
-- Advanced feature: task detail comment thread.
-- ─────────────────────────────────────────────────────────────
create table if not exists public.comments (
  id         uuid primary key default gen_random_uuid(),
  task_id    uuid not null references public.tasks (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  content    text not null,
  created_at timestamptz not null default now()
);

create index if not exists comments_task_id_idx on public.comments (task_id);

alter table public.comments enable row level security;

-- Comments are scoped by the comment author, and further constrained so a
-- guest can only comment on / read comments for tasks they themselves own
-- (tasks are always private to their creator in this app).
create policy "comments: select own"
  on public.comments for select
  using (
    auth.uid() = user_id
    and exists (
      select 1 from public.tasks t
      where t.id = comments.task_id and t.user_id = auth.uid()
    )
  );

create policy "comments: insert own"
  on public.comments for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.tasks t
      where t.id = comments.task_id and t.user_id = auth.uid()
    )
  );

create policy "comments: delete own"
  on public.comments for delete
  using (auth.uid() = user_id);
