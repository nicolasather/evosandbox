-- The players choose how long a race is; who has a like record of wins, draws and losses is put together. Crates, dust and faces.
-- When the time is up whoever has fewer crafts left wins (each browser shows the referee the way that was left; it is checked), level is a draw.
-- `goal` now also has: crates = [{ at: second, of: [three things] }], gift = [three things] for whoever lost the race before. Still no names, addresses or lasting ids.
alter table public.online_matches
  add column gift1 boolean not null default false, add column gift2 boolean not null default false,
  add column dust1 smallint not null default 0, add column dust2 smallint not null default 0,      -- how often each has thrown dust, and when last
  add column dust1_at timestamptz, add column dust2_at timestamptz,
  add column face1 smallint, add column face2 smallint, add column face1_at timestamptz, add column face2_at timestamptz,
  add column final1 smallint, add column final2 smallint;                                          -- proven: crafts left when the time was up

-- How well someone does, from 0 to 1. Somebody new stands in the middle, and a few races do not say much yet.
create function public.online_rate(card jsonb) returns numeric language sql immutable set search_path = '' as $$
  select (coalesce((card->>'w')::numeric, 0) + coalesce((card->>'d')::numeric, 0) / 2 + 2) / (coalesce((card->>'w')::numeric, 0) + coalesce((card->>'d')::numeric, 0) + coalesce((card->>'l')::numeric, 0) + 4) $$;
-- How far apart two may be: little at first, anybody at all once one of them has waited twenty seconds.
create function public.online_near(a jsonb, b jsonb, since timestamptz) returns boolean language sql stable set search_path = '' as $$
  select abs(public.online_rate(a) - public.online_rate(b)) <= 0.12 + 0.045 * extract(epoch from clock_timestamp() - since) $$;

create or replace function public.online_state(m public.online_matches, seat int) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'match', m.id, 'key', case seat when 1 then m.key1 else m.key2 end, 'seat', seat,
    'status', m.status, 'reason', m.reason, 'code', m.code, 'round', m.round, 'rung', m.goal->'rung', 'limit', coalesce((m.goal->>'s')::int, 600) * 1000,
    -- while somebody is still waiting the goal is nobody's business
    'target', case when m.status = 'waiting' then null else m.goal->'t' end, 'path', case when m.status = 'waiting' then null else m.goal->'n' end, 'kit', case when m.status = 'waiting' then '[]'::jsonb else coalesce(m.goal->'kit', '[]') end,
    'crates', case when m.status = 'waiting' then '[]'::jsonb else coalesce(m.goal->'crates', '[]') end,
    'gift', case when m.status = 'waiting' or not (case seat when 1 then m.gift1 else m.gift2 end) then '[]'::jsonb else coalesce(m.goal->'gift', '[]') end,
    'won', case when m.winner is null then null else m.winner = seat end,
    'theirs', case seat when 1 then m.made2 else m.made1 end, 'theirLeft', case seat when 1 then m.left2 else m.left1 end,
    'them', case seat when 1 then m.card2 else m.card1 end,
    'quiet', coalesce(extract(epoch from clock_timestamp() - case seat when 1 then m.seen2 else m.seen1 end) > 6, false),
    'hints', m.hints, 'hintMine', m.hint_by = seat,
    'hintIn', greatest(0, round(extract(epoch from coalesce(case seat when 1 then m.hint1 else m.hint2 end, m.starts_at) + interval '30 seconds' - clock_timestamp()) * 1000)),
    'swapMine', case seat when 1 then m.swap1 else m.swap2 end, 'swapTheirs', case seat when 1 then m.swap2 else m.swap1 end)
  || jsonb_build_object(
    'dust', case seat when 1 then m.dust1 else m.dust2 end,
    'dusted', case seat when 1 then m.dust2 else m.dust1 end, 'dustedFor', round(extract(epoch from clock_timestamp() - case seat when 1 then m.dust2_at else m.dust1_at end) * 1000),
    'face', case seat when 1 then m.face2 else m.face1 end, 'faceFor', round(extract(epoch from clock_timestamp() - case seat when 1 then m.face2_at else m.face1_at end) * 1000),
    'startsIn', round(extract(epoch from m.starts_at - clock_timestamp()) * 1000),
    'took', round(extract(epoch from m.ended_at - m.starts_at) * 1000))
$$;

create or replace function public.online_find(p_goal jsonb, p_v text, p_card jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare i uuid;
begin
  perform pg_advisory_xact_lock(7001);
  select id into i from public.online_matches m
    where status = 'waiting' and code is null and v = p_v and goal->>'rung' = p_goal->>'rung' and seen1 > clock_timestamp() - interval '8 seconds' and public.online_near(card1, p_card, created_at)
    order by abs(public.online_rate(card1) - public.online_rate(p_card)), created_at limit 1;
  if i is not null then return public.online_seat(i, p_card); end if;
  return public.online_open(p_goal, p_v, null, p_card);
end $$;

-- Time is up. As soon as both have shown what was left (or six seconds later) it is decided.
create function public.online_settle(m public.online_matches) returns public.online_matches
language plpgsql set search_path = '' as $$
begin
  if m.status = 'playing' and clock_timestamp() >= public.online_ends(m) and ((m.final1 is not null and m.final2 is not null) or clock_timestamp() >= public.online_ends(m) + interval '6 seconds')
    and coalesce(greatest(m.claim1, m.claim2) < clock_timestamp() - interval '5 seconds', true) then
    update public.online_matches set status = 'done', reason = 'time', ended_at = public.online_ends(m), left1 = coalesce(nullif(m.final1, 9998), left1), left2 = coalesce(nullif(m.final2, 9998), left2),
      winner = case when coalesce(m.final1, 9999) < coalesce(m.final2, 9999) then 1 when coalesce(m.final2, 9999) < coalesce(m.final1, 9999) then 2 end
      where id = m.id returning * into m;
  end if;
  return m;
end $$;

create or replace function public.online_tick(p_match uuid, p_key uuid, p_made int, p_left int) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; s int; n constant timestamptz := clock_timestamp(); other uuid;
begin
  -- still looking: is there by now somebody else who is, near enough? (this lock always comes before that of a row)
  if exists (select 1 from public.online_matches where id = p_match and status = 'waiting' and code is null) then perform pg_advisory_xact_lock(7001); end if;
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  s := case when m.key1 = p_key then 1 else 2 end;
  if m.status = 'waiting' and m.code is null then
    select o.id into other from public.online_matches o
      where o.status = 'waiting' and o.code is null and o.id <> m.id and o.v = m.v and o.goal->>'rung' = m.goal->>'rung' and o.seen1 > n - interval '8 seconds' and public.online_near(o.card1, m.card1, least(o.created_at, m.created_at))
      order by abs(public.online_rate(o.card1) - public.online_rate(m.card1)), o.created_at limit 1;
    if other is not null then delete from public.online_matches where id = m.id; return public.online_seat(other, m.card1); end if;
  end if;
  if s = 1 then update public.online_matches set seen1 = n, made1 = least(greatest(p_made, 0), 999), left1 = least(greatest(p_left, 0), 9999) where id = m.id;
  else update public.online_matches set seen2 = n, made2 = least(greatest(p_made, 0), 999), left2 = least(greatest(p_left, 0), 9999) where id = m.id; end if;
  if m.status = 'playing' and n < public.online_ends(m) and (case s when 1 then m.seen2 else m.seen1 end) < n - interval '30 seconds' then
    update public.online_matches set status = 'done', reason = 'left', winner = s, ended_at = greatest(n, starts_at) where id = m.id;
  end if;
  select * into m from public.online_matches where id = p_match;
  return public.online_state(public.online_settle(m), s);
end $$;

-- What the referee needs to check something: the goal, how long it has been going, and whether this seat had the gift.
create function public.online_peek(p_match uuid, p_key uuid) returns jsonb language sql stable set search_path = '' as $$
  select coalesce((select jsonb_build_object('v', m.v, 'goal', m.goal, 'round', m.round, 'ms', round(extract(epoch from clock_timestamp() - m.starts_at) * 1000), 'gift', case when m.key1 = p_key then m.gift1 else m.gift2 end)
    from public.online_matches m where m.id = p_match and p_key in (m.key1, m.key2)), '{"error":"gone"}') $$;
create or replace function public.online_look(p_match uuid, p_key uuid) returns jsonb
language plpgsql set search_path = '' as $$
begin
  update public.online_matches set claim1 = case when key1 = p_key then coalesce(claim1, clock_timestamp()) else claim1 end,
    claim2 = case when key2 = p_key then coalesce(claim2, clock_timestamp()) else claim2 end
    where id = p_match and p_key in (key1, key2) and (status <> 'playing' or clock_timestamp() >= starts_at);
  if not found then return jsonb_build_object('error', 'gone'); end if;
  return public.online_peek(p_match, p_key);
end $$;

create or replace function public.online_claim(p_match uuid, p_key uuid, p_made int, p_round int, p_true boolean) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; s int; mine timestamptz; other timestamptz;
begin
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  s := case when m.key1 = p_key then 1 else 2 end;
  if not p_true or m.round <> p_round then
    if s = 1 then update public.online_matches set claim1 = null where id = m.id returning * into m; else update public.online_matches set claim2 = null where id = m.id returning * into m; end if;
    return public.online_state(m, s) || jsonb_build_object('refused', not p_true);
  end if;
  mine := case s when 1 then m.claim1 else m.claim2 end; other := case s when 1 then m.claim2 else m.claim1 end;
  if m.status = 'playing' and mine >= m.starts_at then
    if mine >= public.online_ends(m) then -- a moment too late: it counts as nothing left
      if s = 1 then update public.online_matches set claim1 = null, final1 = 0 where id = m.id returning * into m; else update public.online_matches set claim2 = null, final2 = 0 where id = m.id returning * into m; end if;
      m := public.online_settle(m);
    elsif other < mine and other > clock_timestamp() - interval '5 seconds' then
      return public.online_state(m, s); -- somebody was quicker and is still being checked: ask again in a moment
    else
      update public.online_matches set status = 'done', reason = 'made', winner = s, ended_at = mine,
        made1 = case s when 1 then least(p_made, 999) else made1 end, made2 = case s when 2 then least(p_made, 999) else made2 end,
        left1 = case s when 1 then 0 else left1 end, left2 = case s when 2 then 0 else left2 end where id = m.id returning * into m;
    end if;
  end if;
  return public.online_state(m, s);
end $$;

create function public.online_final(p_match uuid, p_key uuid, p_round int, p_left int) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; s int;
begin
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  s := case when m.key1 = p_key then 1 else 2 end;
  if m.status = 'playing' and m.round = p_round and clock_timestamp() >= public.online_ends(m) then
    if s = 1 then update public.online_matches set seen1 = clock_timestamp(), final1 = coalesce(final1, least(p_left, 9998), 9998) where id = m.id returning * into m;
    else update public.online_matches set seen2 = clock_timestamp(), final2 = coalesce(final2, least(p_left, 9998), 9998) where id = m.id returning * into m; end if;
    m := public.online_settle(m);
  end if;
  return public.online_state(m, s);
end $$;

-- Dust over the other one's shelf: once a race, from the thirtieth second on, and once more for whoever is four or more behind.
create function public.online_dust(p_match uuid, p_key uuid) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; s int; n constant timestamptz := clock_timestamp(); thrown int; behind int;
begin
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  s := case when m.key1 = p_key then 1 else 2 end;
  thrown := case s when 1 then m.dust1 else m.dust2 end; behind := case s when 1 then m.left1 - m.left2 else m.left2 - m.left1 end;
  if m.status = 'playing' and n >= m.starts_at + interval '29.7 seconds' and n < public.online_ends(m) and (thrown = 0 or (thrown = 1 and behind >= 4)) then
    if s = 1 then update public.online_matches set dust1 = dust1 + 1, dust1_at = n where id = m.id returning * into m; else update public.online_matches set dust2 = dust2 + 1, dust2_at = n where id = m.id returning * into m; end if;
  end if;
  return public.online_state(m, s);
end $$;

create function public.online_face(p_match uuid, p_key uuid, p_face int) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; s int; n constant timestamptz := clock_timestamp();
begin
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  s := case when m.key1 = p_key then 1 else 2 end;
  if m.status = 'playing' and coalesce(case s when 1 then m.face1_at else m.face2_at end < n - interval '2 seconds', true) then
    if s = 1 then update public.online_matches set face1 = p_face, face1_at = n where id = m.id returning * into m; else update public.online_matches set face2 = p_face, face2_at = n where id = m.id returning * into m; end if;
  end if;
  return public.online_state(m, s);
end $$;

create or replace function public.online_swap(p_match uuid, p_key uuid, p_goal jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; s int; n constant timestamptz := clock_timestamp();
begin
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  s := case when m.key1 = p_key then 1 else 2 end;
  if m.status = 'playing' and m.round = 1 and n between m.starts_at and m.starts_at + interval '31 seconds' and m.claim1 is null and m.claim2 is null then
    if s = 1 then update public.online_matches set swap1 = true where id = m.id returning * into m; else update public.online_matches set swap2 = true where id = m.id returning * into m; end if;
    if m.swap1 and m.swap2 then
      update public.online_matches set goal = p_goal, round = 2, starts_at = n + interval '6 seconds', made1 = 0, made2 = 0, left1 = null, left2 = null,
        hints = 0, hint_by = null, hint1 = null, hint2 = null, dust1 = 0, dust2 = 0, dust1_at = null, dust2_at = null, final1 = null, final2 = null where id = m.id returning * into m;
    end if;
  end if;
  return public.online_state(m, s);
end $$;

-- Again with the same person. Whoever lost the race before finds a crate open at the start of this one.
create or replace function public.online_again(p_match uuid, p_key uuid, p_goal jsonb, p_v text, p_card jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; r jsonb; lost boolean; x public.online_matches;
begin
  perform pg_advisory_xact_lock(7001);
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) and status = 'done' for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  lost := coalesce(m.winner <> case when m.key1 = p_key then 1 else 2 end, false);
  if m.next_id is not null and exists (select 1 from public.online_matches where id = m.next_id and status = 'waiting') then
    if (select v from public.online_matches where id = m.next_id) <> p_v then return jsonb_build_object('error', 'versions'); end if;
    update public.online_matches set gift2 = lost where id = m.next_id;
    return public.online_seat(m.next_id, p_card);
  end if;
  r := public.online_room(p_goal, p_v, p_card);
  if r ? 'match' then
    update public.online_matches set next_id = (r->>'match')::uuid where id = m.id;
    update public.online_matches set gift1 = lost where id = (r->>'match')::uuid returning * into x;
  end if;
  return r;
end $$;

do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'online\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;
