-- Visitors may share more than one wish; spam is stopped by rate limits instead.
-- 1. drop the one-active-wish-per-browser rule (device_hash stays: it is now a rate-limit key)
drop index if exists public.wishes_one_per_device;

-- 2. the quota check now says which limit was hit, so the visitor gets the right message
drop function if exists public.consume_wish_quota(text, int, interval, int, interval);
create function public.consume_wish_quota(
  p_ip_hash text,
  p_short int default 3,
  p_short_window interval default interval '10 minutes',
  p_long int default 10,
  p_long_window interval default interval '24 hours'
)
returns text -- 'ok' (attempt recorded) | 'short' (slow down) | 'long' (daily limit) | 'invalid'
language plpgsql
security definer
set search_path = ''
as $$
declare
  n_short int;
  n_long int;
begin
  if p_ip_hash is null or char_length(p_ip_hash) <> 64 then
    return 'invalid';
  end if;
  -- serialise attempts with the same key so parallel requests can't slip past the limit
  perform pg_advisory_xact_lock(hashtextextended(p_ip_hash, 0));
  delete from private.rate_events where created_at < now() - interval '2 days';
  select count(*) filter (where created_at > now() - p_short_window),
         count(*) filter (where created_at > now() - p_long_window)
    into n_short, n_long
    from private.rate_events
   where ip_hash = p_ip_hash and created_at > now() - greatest(p_short_window, p_long_window);
  if n_long >= p_long then
    return 'long';
  end if;
  if n_short >= p_short then
    return 'short';
  end if;
  insert into private.rate_events (ip_hash) values (p_ip_hash);
  return 'ok';
end;
$$;
revoke all on function public.consume_wish_quota(text, int, interval, int, interval) from public, anon, authenticated;
grant execute on function public.consume_wish_quota(text, int, interval, int, interval) to service_role;
