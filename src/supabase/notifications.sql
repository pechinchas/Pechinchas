-- 1. NOTIFICAÇÕES

create table public.user_notifications (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references auth.users(id) on delete cascade,

  event_key text not null
    check (length(event_key) between 1 and 200),

  kind text not null
    check (kind in ('price', 'offer', 'goal')),

  title text not null,
  message text not null,

  target_path text not null default '/notificacoes',

  is_read boolean not null default false,

  created_at timestamptz not null default now(),

  unique (user_id, event_key)
);

create index notifications_user_date_idx
  on public.user_notifications (
    user_id,
    created_at desc
  );


-- 2. PREFERÊNCIAS DE AVISOS

create table public.notification_preferences (
  user_id uuid primary key
    references auth.users(id) on delete cascade,

  price_alerts boolean not null default true,
  offer_alerts boolean not null default true,
  goal_alerts boolean not null default true
);


-- 3. HISTÓRICO DE ATIVIDADES

create table public.activity_events (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references auth.users(id) on delete cascade,

  action text not null,
  summary text not null,

  target_path text not null default '/',

  created_at timestamptz not null default now()
);

create index activity_events_user_date_idx
  on public.activity_events (
    user_id,
    created_at desc
  );


-- 4. ATIVAR ROW LEVEL SECURITY

alter table public.user_notifications
enable row level security;

alter table public.notification_preferences
enable row level security;

alter table public.activity_events
enable row level security;


-- 5. PERMISSÕES

revoke all on table
  public.user_notifications,
  public.notification_preferences,
  public.activity_events
from anon, authenticated;

grant select, insert, update, delete
on public.user_notifications
to authenticated;

grant select, insert, update
on public.notification_preferences
to authenticated;

grant select, insert, delete
on public.activity_events
to authenticated;


-- 6. RLS: NOTIFICAÇÕES

create policy "notifications_select_own"
on public.user_notifications
for select to authenticated
using ((select auth.uid()) = user_id);

create policy "notifications_insert_own"
on public.user_notifications
for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "notifications_update_own"
on public.user_notifications
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "notifications_delete_own"
on public.user_notifications
for delete to authenticated
using ((select auth.uid()) = user_id);


-- 7. RLS: PREFERÊNCIAS

create policy "preferences_select_own"
on public.notification_preferences
for select to authenticated
using ((select auth.uid()) = user_id);

create policy "preferences_insert_own"
on public.notification_preferences
for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "preferences_update_own"
on public.notification_preferences
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);


-- 8. RLS: HISTÓRICO

create policy "activity_select_own"
on public.activity_events
for select to authenticated
using ((select auth.uid()) = user_id);

create policy "activity_insert_own"
on public.activity_events
for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "activity_delete_own"
on public.activity_events
for delete to authenticated
using ((select auth.uid()) = user_id);