-- AlgoQuest: per-user progress.
-- Every table is keyed by the signed-in user and protected by row level security,
-- so the browser can read and write directly and each user only ever sees their own rows.

create table if not exists public.profiles (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  xp          integer not null default 0 check (xp >= 0),
  unlock_all  boolean not null default false,
  -- problems whose solution was revealed since their last accepted submission
  revealed    text[]  not null default '{}',
  updated_at  timestamptz not null default now()
);

create table if not exists public.problem_progress (
  user_id         uuid not null references auth.users (id) on delete cascade,
  problem_id      text not null,
  first_solved_at timestamptz not null,
  last_passed_at  timestamptz not null,
  stage           smallint not null default 0 check (stage >= 0),
  next_review_at  timestamptz not null,
  reviews         integer not null default 0,
  interview_done  boolean not null default false,
  primary key (user_id, problem_id)
);

create index if not exists problem_progress_due_idx on public.problem_progress (user_id, next_review_at);

create table if not exists public.activity_days (
  user_id uuid not null references auth.users (id) on delete cascade,
  day     date not null,
  primary key (user_id, day)
);

create table if not exists public.drafts (
  user_id    uuid not null references auth.users (id) on delete cascade,
  problem_id text not null,
  code       text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, problem_id)
);

alter table public.profiles         enable row level security;
alter table public.problem_progress enable row level security;
alter table public.activity_days    enable row level security;
alter table public.drafts           enable row level security;

-- One policy per table: a user can do anything with their own rows and nothing else.
create policy "own profile"  on public.profiles         for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own progress" on public.problem_progress for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own activity" on public.activity_days    for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own drafts"   on public.drafts           for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- The project doesn't expose new tables to the Data API automatically, so grant access explicitly:
-- only signed-in users, and row level security above still limits them to their own rows.
grant select, insert, update, delete on public.profiles, public.problem_progress, public.activity_days, public.drafts to authenticated;
