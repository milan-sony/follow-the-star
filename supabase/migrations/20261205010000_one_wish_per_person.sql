-- One wish per person: each browser gets a random private id (httpOnly cookie); only its
-- salted SHA-256 is stored. A rejected wish frees the slot so a visitor can try again.
alter table public.wishes add column if not exists device_hash text check (device_hash is null or length(device_hash) = 64);

create unique index if not exists wishes_one_per_device
  on public.wishes (device_hash)
  where device_hash is not null and status <> 'rejected';

-- device_hash is never exposed: authenticated (admins) keep table-level select; anon has no access.
comment on column public.wishes.device_hash is 'salted SHA-256 of a random per-browser id; enforces one wish per person';
