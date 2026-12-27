-- What a player shows the other one (wins, draws, losses and Kardashev scale, all kept in their own browser), and the draw after ten minutes.
alter table public.online_matches add column card1 jsonb not null default '{}', add column card2 jsonb not null default '{}';
alter table public.online_matches drop constraint online_matches_reason_check;
alter table public.online_matches add constraint online_matches_reason_check check (reason in ('made','left','time'));

drop function public.online_find(text);
drop function public.online_room(text);
drop function public.online_join(text);
drop function public.online_again(uuid, uuid);
drop function public.online_open(text, text);
drop function public.online_seat(uuid);

create function public.online_limit() returns interval language sql immutable set search_path = '' as $$ select interval '10 minutes' $$;

create or replace function public.online_state(m public.online_matches, seat int) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'match', m.id, 'key', case seat when 1 then m.key1 else m.key2 end, 'seat', seat,
    'status', m.status, 'reason', m.reason, 'code', m.code, 'target', m.target,
    'won', case when m.winner is null then null else m.winner = seat end,
    'theirs', case seat when 1 then m.made2 else m.made1 end,
    'them', case seat when 1 then m.card2 else m.card1 end,
    'quiet', coalesce(extract(epoch from clock_timestamp() - case seat when 1 then m.seen2 else m.seen1 end) > 6, false),
    'limit', round(extract(epoch from public.online_limit()) * 1000),
    'startsIn', round(extract(epoch from m.starts_at - clock_timestamp()) * 1000),
    'took', round(extract(epoch from m.ended_at - m.starts_at) * 1000))
$$;

create function public.online_open(p_target text, p_code text, p_card jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches;
begin
  delete from public.online_matches where created_at < now() - interval '2 hours';
  if (select count(*) from public.online_matches where status <> 'done') >= 100 then
    return jsonb_build_object('error', 'full');
  end if;
  insert into public.online_matches (target, code, card1) values (p_target, p_code, p_card) returning * into m;
  return public.online_state(m, 1);
end $$;

create function public.online_seat(p_id uuid, p_card jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches;
begin
  update public.online_matches set status = 'playing', key2 = gen_random_uuid(), seen2 = clock_timestamp(), card2 = p_card,
    starts_at = clock_timestamp() + interval '6 seconds'
    where id = p_id and status = 'waiting' returning * into m;
  return public.online_state(m, 2);
end $$;

create function public.online_find(p_target text, p_card jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare v uuid;
begin
  perform pg_advisory_xact_lock(7001);
  select id into v from public.online_matches
    where status = 'waiting' and code is null and target = p_target and seen1 > clock_timestamp() - interval '8 seconds'
    order by created_at limit 1;
  if v is not null then return public.online_seat(v, p_card); end if;
  return public.online_open(p_target, null, p_card);
end $$;

create function public.online_room(p_target text, p_card jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare c text; abc constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  perform pg_advisory_xact_lock(7001);
  loop
    select string_agg(substr(abc, 1 + floor(random() * length(abc))::int, 1), '') into c from generate_series(1, 5);
    exit when not exists (select 1 from public.online_matches where code = c);
  end loop;
  return public.online_open(p_target, c, p_card);
end $$;

create function public.online_join(p_code text, p_card jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare v uuid;
begin
  perform pg_advisory_xact_lock(7001);
  select id into v from public.online_matches
    where code = upper(p_code) and status = 'waiting' and seen1 > clock_timestamp() - interval '10 minutes';
  if v is null then return jsonb_build_object('error', 'no_room'); end if;
  return public.online_seat(v, p_card);
end $$;

create or replace function public.online_tick(p_match uuid, p_key uuid, p_made int) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; s int;
begin
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  s := case when m.key1 = p_key then 1 else 2 end;
  if s = 1 then update public.online_matches set seen1 = clock_timestamp(), made1 = least(greatest(p_made, 0), 999) where id = m.id;
  else update public.online_matches set seen2 = clock_timestamp(), made2 = least(greatest(p_made, 0), 999) where id = m.id; end if;
  if m.status = 'playing' then
    if clock_timestamp() >= m.starts_at + public.online_limit() then
      update public.online_matches set status = 'done', reason = 'time', ended_at = m.starts_at + public.online_limit() where id = m.id;
    elsif (case s when 1 then m.seen2 else m.seen1 end) < clock_timestamp() - interval '30 seconds' then
      update public.online_matches set status = 'done', reason = 'left', winner = s, ended_at = greatest(clock_timestamp(), starts_at) where id = m.id;
    end if;
  end if;
  select * into m from public.online_matches where id = p_match;
  return public.online_state(m, s);
end $$;

create or replace function public.online_claim(p_match uuid, p_key uuid, p_made int) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; s int;
begin
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  if m.status = 'playing' and clock_timestamp() >= m.starts_at + public.online_limit() then return public.online_tick(p_match, p_key, p_made); end if;
  s := case when m.key1 = p_key then 1 else 2 end;
  if m.status = 'playing' and clock_timestamp() >= m.starts_at then
    update public.online_matches set status = 'done', reason = 'made', winner = s, ended_at = clock_timestamp(),
      made1 = case s when 1 then least(p_made, 999) else made1 end, made2 = case s when 2 then least(p_made, 999) else made2 end
      where id = m.id returning * into m;
  end if;
  return public.online_state(m, s);
end $$;

create function public.online_again(p_match uuid, p_key uuid, p_card jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; r jsonb;
begin
  perform pg_advisory_xact_lock(7001);
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) and status = 'done' for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  if m.next_id is not null and exists (select 1 from public.online_matches where id = m.next_id and status = 'waiting') then
    return public.online_seat(m.next_id, p_card);
  end if;
  r := public.online_room(m.target, p_card);
  if r ? 'match' then update public.online_matches set next_id = (r->>'match')::uuid where id = m.id; end if;
  return r;
end $$;

do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'online\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;
