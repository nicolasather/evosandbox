-- Online races (tab Online). Two players, one target item, first to make it wins.
-- No accounts, names, addresses or lasting player ids: a seat is a random key that lives as long as its match.
-- Only the edge function (service_role) may touch any of this.
create table public.online_matches (
  id uuid primary key default gen_random_uuid(),
  code text unique,                       -- null: open to anyone looking for an opponent
  target text not null,
  status text not null default 'waiting' check (status in ('waiting','playing','done')),
  reason text check (reason in ('made','left')),
  winner smallint,
  key1 uuid not null default gen_random_uuid(),
  key2 uuid,
  made1 smallint not null default 0,
  made2 smallint not null default 0,
  seen1 timestamptz not null default now(),
  seen2 timestamptz,
  created_at timestamptz not null default now(),
  starts_at timestamptz,
  ended_at timestamptz,
  next_id uuid
);
create index online_matches_status on public.online_matches (status, created_at);
alter table public.online_matches enable row level security;

create function public.online_state(m public.online_matches, seat int) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'match', m.id, 'key', case seat when 1 then m.key1 else m.key2 end, 'seat', seat,
    'status', m.status, 'reason', m.reason, 'code', m.code, 'target', m.target,
    'won', case when m.winner is null then null else m.winner = seat end,
    'theirs', case seat when 1 then m.made2 else m.made1 end,
    'quiet', coalesce(extract(epoch from clock_timestamp() - case seat when 1 then m.seen2 else m.seen1 end) > 6, false),
    'startsIn', round(extract(epoch from m.starts_at - clock_timestamp()) * 1000),
    'took', round(extract(epoch from m.ended_at - m.starts_at) * 1000))
$$;

create function public.online_open(p_target text, p_code text) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches;
begin
  delete from public.online_matches where created_at < now() - interval '2 hours';
  if (select count(*) from public.online_matches where status <> 'done') >= 100 then
    return jsonb_build_object('error', 'full');
  end if;
  insert into public.online_matches (target, code) values (p_target, p_code) returning * into m;
  return public.online_state(m, 1);
end $$;

create function public.online_seat(p_id uuid) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches;
begin
  update public.online_matches set status = 'playing', key2 = gen_random_uuid(), seen2 = clock_timestamp(),
    starts_at = clock_timestamp() + interval '6 seconds'
    where id = p_id and status = 'waiting' returning * into m;
  return public.online_state(m, 2);
end $$;

-- One lock for every way into a match: two people pressing at the same instant meet, instead of both waiting.
create function public.online_find(p_target text) returns jsonb
language plpgsql set search_path = '' as $$
declare v uuid;
begin
  perform pg_advisory_xact_lock(7001);
  select id into v from public.online_matches
    where status = 'waiting' and code is null and target = p_target and seen1 > clock_timestamp() - interval '8 seconds'
    order by created_at limit 1;
  if v is not null then return public.online_seat(v); end if;
  return public.online_open(p_target, null);
end $$;

create function public.online_room(p_target text) returns jsonb
language plpgsql set search_path = '' as $$
declare c text; abc constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  perform pg_advisory_xact_lock(7001);
  loop
    select string_agg(substr(abc, 1 + floor(random() * length(abc))::int, 1), '') into c from generate_series(1, 5);
    exit when not exists (select 1 from public.online_matches where code = c);
  end loop;
  return public.online_open(p_target, c);
end $$;

create function public.online_join(p_code text) returns jsonb
language plpgsql set search_path = '' as $$
declare v uuid;
begin
  perform pg_advisory_xact_lock(7001);
  select id into v from public.online_matches
    where code = upper(p_code) and status = 'waiting' and seen1 > clock_timestamp() - interval '10 minutes';
  if v is null then return jsonb_build_object('error', 'no_room'); end if;
  return public.online_seat(v);
end $$;

-- "I am still here, this is how many I have made, what is happening?" A player silent for 30 seconds has left.
create function public.online_tick(p_match uuid, p_key uuid, p_made int) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; s int;
begin
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  s := case when m.key1 = p_key then 1 else 2 end;
  if s = 1 then update public.online_matches set seen1 = clock_timestamp(), made1 = least(greatest(p_made, 0), 999) where id = m.id;
  else update public.online_matches set seen2 = clock_timestamp(), made2 = least(greatest(p_made, 0), 999) where id = m.id; end if;
  if m.status = 'playing' and (case s when 1 then m.seen2 else m.seen1 end) < clock_timestamp() - interval '30 seconds' then
    update public.online_matches set status = 'done', reason = 'left', winner = s, ended_at = greatest(clock_timestamp(), starts_at) where id = m.id;
  end if;
  select * into m from public.online_matches where id = p_match;
  return public.online_state(m, s);
end $$;

-- The row lock decides: whichever claim gets here first is the winner, the second one is told so.
create function public.online_claim(p_match uuid, p_key uuid, p_made int) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; s int;
begin
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  s := case when m.key1 = p_key then 1 else 2 end;
  if m.status = 'playing' and clock_timestamp() >= m.starts_at then
    update public.online_matches set status = 'done', reason = 'made', winner = s, ended_at = clock_timestamp(),
      made1 = case s when 1 then least(p_made, 999) else made1 end, made2 = case s when 2 then least(p_made, 999) else made2 end
      where id = m.id returning * into m;
  end if;
  return public.online_state(m, s);
end $$;

create function public.online_leave(p_match uuid, p_key uuid) returns jsonb
language plpgsql set search_path = '' as $$
begin
  delete from public.online_matches where id = p_match and key1 = p_key and status = 'waiting';
  update public.online_matches set status = 'done', reason = 'left', winner = case when key1 = p_key then 2 else 1 end,
    ended_at = greatest(clock_timestamp(), starts_at)
    where id = p_match and p_key in (key1, key2) and status = 'playing';
  return jsonb_build_object('ok', true);
end $$;

-- Again with the same person: the first to ask opens the next match, the other sits down in it.
create function public.online_again(p_match uuid, p_key uuid) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; r jsonb;
begin
  perform pg_advisory_xact_lock(7001);
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) and status = 'done' for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  if m.next_id is not null and exists (select 1 from public.online_matches where id = m.next_id and status = 'waiting') then
    return public.online_seat(m.next_id);
  end if;
  r := public.online_room(m.target);
  if r ? 'match' then update public.online_matches set next_id = (r->>'match')::uuid where id = m.id; end if;
  return r;
end $$;

revoke all on public.online_matches from anon, authenticated;
do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'online\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;
grant all on public.online_matches to service_role;
