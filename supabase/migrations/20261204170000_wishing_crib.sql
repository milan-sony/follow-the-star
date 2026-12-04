-- Follow the Star — wishing crib, moderation, admin, content overrides.
--
-- Security model (see docs/DATABASE_SETUP.md):
--   * public.wishes        — every submission. NO access for anon. Admins (RLS + private.is_admin()) only.
--                            Inserted exclusively by the Next.js server with the service-role key.
--   * public.public_stars  — read-only projection of APPROVED wishes, safe for the world:
--                            no internal id, no ip hash, no status. Kept in sync by a trigger.
--                            Published to Realtime; DELETE events carry only public_id.
--   * public.admins        — who may moderate. Managed manually by the owner (SQL), never via the API.
--   * public.content_overrides — editable story/quiz text; world-readable, admin-writable.
--   * private.*            — helper functions + rate-limit log; schema is not exposed by the Data API.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated, service_role;

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.wish_status as enum ('pending', 'approved', 'rejected', 'hidden');
create type public.wish_category as enum ('prayer', 'hope', 'family', 'peace', 'gratitude', 'blessing', 'general');

-- ---------------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

-- SECURITY DEFINER so RLS policies can consult admins without exposing it; lives in the
-- unexposed private schema; empty search_path; checks the caller's own uid only.
create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated, service_role;

-- A signed-in user may see only their own admin row (lets the app ask "am I an admin?").
create policy "admins: read own row" on public.admins for select to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Wishes (private)
-- ---------------------------------------------------------------------------
create table public.wishes (
  id uuid primary key default gen_random_uuid(),
  public_id uuid not null unique default gen_random_uuid(),
  display_name text check (display_name is null or char_length(display_name) between 1 and 40),
  message text not null check (char_length(message) between 3 and 280),
  category public.wish_category not null default 'hope',
  status public.wish_status not null default 'pending',
  featured boolean not null default false,
  flagged boolean not null default false,
  flag_reason text check (flag_reason is null or char_length(flag_reason) <= 200),
  content_hash text not null check (char_length(content_hash) = 64),
  ip_hash text not null check (char_length(ip_hash) = 64),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users (id) on delete set null
);
create index wishes_status_created_idx on public.wishes (status, created_at desc);
create index wishes_content_hash_idx on public.wishes (content_hash, created_at desc);
create index wishes_ip_hash_idx on public.wishes (ip_hash, created_at desc);
create index wishes_reviewed_by_idx on public.wishes (reviewed_by);
alter table public.wishes enable row level security;

create policy "wishes: admins read" on public.wishes for select to authenticated
  using ((select private.is_admin()));
create policy "wishes: admins update" on public.wishes for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "wishes: admins delete" on public.wishes for delete to authenticated
  using ((select private.is_admin()));
-- no INSERT policy: visitors never insert directly; the server uses the service role.

-- ---------------------------------------------------------------------------
-- Public stars (projection of approved wishes)
-- ---------------------------------------------------------------------------
create table public.public_stars (
  public_id uuid primary key,
  display_name text,
  message text not null,
  category public.wish_category not null,
  featured boolean not null default false,
  approved_at timestamptz not null default now()
);
create index public_stars_approved_idx on public.public_stars (approved_at desc);
alter table public.public_stars enable row level security;
create policy "public_stars: anyone can read" on public.public_stars for select to anon, authenticated
  using (true);

create function private.sync_public_star()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.public_stars where public_id = old.public_id;
    return old;
  end if;
  if new.status = 'approved' then
    insert into public.public_stars (public_id, display_name, message, category, featured, approved_at)
    values (new.public_id, new.display_name, new.message, new.category, new.featured, coalesce(new.reviewed_at, now()))
    on conflict (public_id) do update
      set display_name = excluded.display_name,
          message = excluded.message,
          category = excluded.category,
          featured = excluded.featured;
  else
    delete from public.public_stars where public_id = new.public_id;
  end if;
  return new;
end;
$$;
revoke all on function private.sync_public_star() from public, anon, authenticated;

create trigger wishes_sync_public_star
after insert or update or delete on public.wishes
for each row execute function private.sync_public_star();

-- ---------------------------------------------------------------------------
-- Content overrides (admin-editable story/quiz/scripture data; validated by the app)
-- ---------------------------------------------------------------------------
create table public.content_overrides (
  key text primary key check (key ~ '^[a-z][a-z0-9_.:-]{1,80}$'),
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
create index content_overrides_updated_by_idx on public.content_overrides (updated_by);
alter table public.content_overrides enable row level security;
create policy "content: anyone can read" on public.content_overrides for select to anon, authenticated
  using (true);
create policy "content: admins insert" on public.content_overrides for insert to authenticated
  with check ((select private.is_admin()));
create policy "content: admins update" on public.content_overrides for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "content: admins delete" on public.content_overrides for delete to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- Rate limiting (server only)
-- ---------------------------------------------------------------------------
create table private.rate_events (
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index rate_events_ip_created_idx on private.rate_events (ip_hash, created_at desc);
create index rate_events_created_idx on private.rate_events (created_at);
alter table private.rate_events enable row level security;
revoke all on private.rate_events from public, anon, authenticated;

-- Records one attempt and returns whether it is within limits: at most p_short attempts per
-- p_short_window and p_long per p_long_window. Callable by the service role only.
create function public.consume_wish_quota(
  p_ip_hash text,
  p_short int default 3,
  p_short_window interval default interval '10 minutes',
  p_long int default 10,
  p_long_window interval default interval '24 hours'
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  n_short int;
  n_long int;
begin
  if p_ip_hash is null or char_length(p_ip_hash) <> 64 then
    return false;
  end if;
  -- serialise attempts from the same visitor so parallel requests can't slip past the limit
  perform pg_advisory_xact_lock(hashtextextended(p_ip_hash, 0));
  delete from private.rate_events where created_at < now() - interval '2 days';
  select count(*) filter (where created_at > now() - p_short_window),
         count(*) filter (where created_at > now() - p_long_window)
    into n_short, n_long
    from private.rate_events
   where ip_hash = p_ip_hash and created_at > now() - greatest(p_short_window, p_long_window);
  if n_short >= p_short or n_long >= p_long then
    return false;
  end if;
  insert into private.rate_events (ip_hash) values (p_ip_hash);
  return true;
end;
$$;
revoke all on function public.consume_wish_quota(text, int, interval, int, interval) from public, anon, authenticated;
grant execute on function public.consume_wish_quota(text, int, interval, int, interval) to service_role;

-- ---------------------------------------------------------------------------
-- Admin dashboard statistics (runs as the caller; RLS already limits wishes to admins)
-- ---------------------------------------------------------------------------
create function public.admin_stats()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  result jsonb;
begin
  if not (select private.is_admin()) then
    raise exception 'not authorised' using errcode = '42501';
  end if;
  select jsonb_build_object(
    'total', count(*),
    'pending', count(*) filter (where w.status = 'pending'),
    'approved', count(*) filter (where w.status = 'approved'),
    'rejected', count(*) filter (where w.status = 'rejected'),
    'hidden', count(*) filter (where w.status = 'hidden'),
    'flagged', count(*) filter (where w.flagged and w.status = 'pending'),
    'featured', count(*) filter (where w.featured and w.status = 'approved'),
    'by_category', coalesce((select jsonb_object_agg(c.category, c.n) from (select w2.category, count(*) n from public.wishes w2 group by w2.category) c), '{}'::jsonb),
    'daily', coalesce((
      select jsonb_agg(jsonb_build_object('day', d.day, 'count', coalesce(x.n, 0)) order by d.day)
      from generate_series((now() at time zone 'utc')::date - 13, (now() at time zone 'utc')::date, interval '1 day') as d(day)
      left join (select (w3.created_at at time zone 'utc')::date as day, count(*) n from public.wishes w3 where w3.created_at > now() - interval '15 days' group by 1) x on x.day = d.day
    ), '[]'::jsonb)
  ) into result
  from public.wishes w;
  return result;
end;
$$;
revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;

-- ---------------------------------------------------------------------------
-- Grants: least privilege, explicit (new tables may otherwise be auto-granted to API roles)
-- ---------------------------------------------------------------------------
revoke all on public.wishes, public.public_stars, public.admins, public.content_overrides from anon, authenticated;
grant select, delete on public.wishes to authenticated;                  -- RLS: admins only
-- admins may change moderation fields only — never a visitor's words, name or hashes
grant update (status, featured, flagged, reviewed_at, reviewed_by) on public.wishes to authenticated;
grant select on public.public_stars to anon, authenticated;
grant select on public.admins to authenticated;                           -- RLS: own row only
grant select on public.content_overrides to anon, authenticated;
grant insert, update, delete on public.content_overrides to authenticated; -- RLS: admins only
grant all on public.wishes, public.public_stars, public.admins, public.content_overrides to service_role;
grant all on private.rate_events to service_role;

-- ---------------------------------------------------------------------------
-- Realtime: broadcast changes to the public projection only
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.public_stars;

-- (applied to the live project as a follow-up migration: categories renamed to the brief's list —
--  healing→prayer, joy→blessing, other→general; the create type above already uses the final names)

-- primary key for the rate log (performance advisor 0004)
alter table private.rate_events add column id bigint generated always as identity primary key;
