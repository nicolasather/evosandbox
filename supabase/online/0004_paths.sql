-- Any item of the game may be the goal. The referee draws it (lib/online/server.ts) and writes here what both players race for: `goal` =
-- { t: place in the catalogue, n: minimum path, rung: class, s: seconds, kit: what both are handed at the start, asked: the class that was asked for }.
-- `v` is the version of the catalogue: only two players with the same one can meet. Still no names, addresses or lasting ids.
alter table public.online_matches
  add column v text not null default '', add column goal jsonb not null default '{}', add column round smallint not null default 1,
  add column left1 smallint, add column left2 smallint,                               -- what each still has to make, as their browser counts it
  add column hints smallint not null default 0, add column hint_by smallint,          -- hints given so far (both players get each), and who asked last
  add column hint1 timestamptz, add column hint2 timestamptz,
  add column swap1 boolean not null default false, add column swap2 boolean not null default false,
  add column claim1 timestamptz, add column claim2 timestamptz;                       -- when a claim came in; it counts once the referee has checked it
alter table public.online_matches alter column target drop not null;

-- The functions of 0002 stay beside the new ones (other arguments): a page opened before this still finds them. Nothing new calls them.

create function public.online_ends(m public.online_matches) returns timestamptz language sql stable set search_path = '' as
$$ select m.starts_at + make_interval(secs => coalesce((m.goal->>'s')::int, 600)) $$;

create or replace function public.online_state(m public.online_matches, seat int) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'match', m.id, 'key', case seat when 1 then m.key1 else m.key2 end, 'seat', seat,
    'status', m.status, 'reason', m.reason, 'code', m.code, 'round', m.round, 'rung', m.goal->'rung', 'limit', coalesce((m.goal->>'s')::int, 600) * 1000,
    -- while somebody is still waiting the goal is nobody's business
    'target', case when m.status = 'waiting' then null else m.goal->'t' end, 'path', case when m.status = 'waiting' then null else m.goal->'n' end, 'kit', case when m.status = 'waiting' then '[]'::jsonb else coalesce(m.goal->'kit', '[]') end,
    'won', case when m.winner is null then null else m.winner = seat end,
    'theirs', case seat when 1 then m.made2 else m.made1 end, 'theirLeft', case seat when 1 then m.left2 else m.left1 end,
    'them', case seat when 1 then m.card2 else m.card1 end,
    'quiet', coalesce(extract(epoch from clock_timestamp() - case seat when 1 then m.seen2 else m.seen1 end) > 6, false),
    'hints', m.hints, 'hintMine', m.hint_by = seat,
    'hintIn', greatest(0, round(extract(epoch from coalesce(case seat when 1 then m.hint1 else m.hint2 end, m.starts_at) + interval '30 seconds' - clock_timestamp()) * 1000)),
    'swapMine', case seat when 1 then m.swap1 else m.swap2 end, 'swapTheirs', case seat when 1 then m.swap2 else m.swap1 end,
    'startsIn', round(extract(epoch from m.starts_at - clock_timestamp()) * 1000),
    'took', round(extract(epoch from m.ended_at - m.starts_at) * 1000))
$$;

create function public.online_open(p_goal jsonb, p_v text, p_code text, p_card jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches;
begin
  delete from public.online_matches where created_at < now() - interval '2 hours';
  if (select count(*) from public.online_matches where status <> 'done') >= 100 then return jsonb_build_object('error', 'full'); end if;
  insert into public.online_matches (goal, v, code, card1) values (p_goal, p_v, p_code, p_card) returning * into m;
  return public.online_state(m, 1);
end $$;

create function public.online_find(p_goal jsonb, p_v text, p_card jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare i uuid;
begin
  perform pg_advisory_xact_lock(7001);
  select id into i from public.online_matches
    where status = 'waiting' and code is null and v = p_v and seen1 > clock_timestamp() - interval '8 seconds' order by created_at limit 1;
  if i is not null then return public.online_seat(i, p_card); end if;
  return public.online_open(p_goal, p_v, null, p_card);
end $$;

create function public.online_room(p_goal jsonb, p_v text, p_card jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare c text; abc constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  perform pg_advisory_xact_lock(7001);
  loop
    select string_agg(substr(abc, 1 + floor(random() * length(abc))::int, 1), '') into c from generate_series(1, 5);
    exit when not exists (select 1 from public.online_matches where code = c);
  end loop;
  return public.online_open(p_goal, p_v, c, p_card);
end $$;

create function public.online_join(p_code text, p_v text, p_card jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches;
begin
  perform pg_advisory_xact_lock(7001);
  select * into m from public.online_matches where code = upper(p_code) and status = 'waiting' and seen1 > clock_timestamp() - interval '10 minutes';
  if m.id is null then return jsonb_build_object('error', 'no_room'); end if;
  if m.v <> p_v then return jsonb_build_object('error', 'versions'); end if;
  return public.online_seat(m.id, p_card);
end $$;

create function public.online_tick(p_match uuid, p_key uuid, p_made int, p_left int) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; s int; n constant timestamptz := clock_timestamp();
begin
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  s := case when m.key1 = p_key then 1 else 2 end;
  if s = 1 then update public.online_matches set seen1 = n, made1 = least(greatest(p_made, 0), 999), left1 = least(greatest(p_left, 0), 9999) where id = m.id;
  else update public.online_matches set seen2 = n, made2 = least(greatest(p_made, 0), 999), left2 = least(greatest(p_left, 0), 9999) where id = m.id; end if;
  if m.status = 'playing' then
    -- a claim that is being looked at holds the clock for a moment
    if n >= public.online_ends(m) and coalesce(greatest(m.claim1, m.claim2) < n - interval '5 seconds', true) then
      update public.online_matches set status = 'done', reason = 'time', ended_at = public.online_ends(m) where id = m.id;
    elsif (case s when 1 then m.seen2 else m.seen1 end) < n - interval '30 seconds' then
      update public.online_matches set status = 'done', reason = 'left', winner = s, ended_at = greatest(n, starts_at) where id = m.id;
    end if;
  end if;
  select * into m from public.online_matches where id = p_match;
  return public.online_state(m, s);
end $$;

-- A claim comes in: note when, and tell the referee what it has to be checked against.
create function public.online_look(p_match uuid, p_key uuid) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches;
begin
  update public.online_matches set claim1 = case when key1 = p_key then coalesce(claim1, clock_timestamp()) else claim1 end,
    claim2 = case when key2 = p_key then coalesce(claim2, clock_timestamp()) else claim2 end
    where id = p_match and p_key in (key1, key2) and (status <> 'playing' or clock_timestamp() >= starts_at) returning * into m;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  return jsonb_build_object('v', m.v, 'goal', m.goal, 'round', m.round);
end $$;

-- The claim holds (p_true) or it does not. Whoever came in first wins, however long the check took; the other one is told so.
create function public.online_claim(p_match uuid, p_key uuid, p_made int, p_round int, p_true boolean) returns jsonb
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
    if mine >= public.online_ends(m) then
      update public.online_matches set status = 'done', reason = 'time', ended_at = public.online_ends(m) where id = m.id returning * into m;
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

-- One player asks, both get a hint. Each may ask once in thirty seconds, the first time thirty seconds after the start.
create function public.online_hint(p_match uuid, p_key uuid) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; s int; n constant timestamptz := clock_timestamp();
begin
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  s := case when m.key1 = p_key then 1 else 2 end;
  if m.status = 'playing' and n < public.online_ends(m) and n >= coalesce(case s when 1 then m.hint1 else m.hint2 end, m.starts_at) + interval '29.7 seconds' then
    update public.online_matches set hints = hints + 1, hint_by = s, hint1 = case s when 1 then n else hint1 end, hint2 = case s when 2 then n else hint2 end where id = m.id returning * into m;
  end if;
  return public.online_state(m, s);
end $$;

-- Another item, once a match and only when both want it, within the first thirty seconds. The race starts over.
create function public.online_swap(p_match uuid, p_key uuid, p_goal jsonb) returns jsonb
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
        hints = 0, hint_by = null, hint1 = null, hint2 = null where id = m.id returning * into m;
    end if;
  end if;
  return public.online_state(m, s);
end $$;

-- What was asked for in this match, so that the next one can be drawn the same way.
create function public.online_asked(p_match uuid, p_key uuid) returns jsonb language sql stable set search_path = '' as
$$ select coalesce((select jsonb_build_object('asked', goal->'asked', 'rung', goal->'rung') from public.online_matches where id = p_match and p_key in (key1, key2)), '{}') $$;

create function public.online_again(p_match uuid, p_key uuid, p_goal jsonb, p_v text, p_card jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; r jsonb;
begin
  perform pg_advisory_xact_lock(7001);
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) and status = 'done' for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  if m.next_id is not null and exists (select 1 from public.online_matches where id = m.next_id and status = 'waiting') then
    if (select v from public.online_matches where id = m.next_id) <> p_v then return jsonb_build_object('error', 'versions'); end if;
    return public.online_seat(m.next_id, p_card);
  end if;
  r := public.online_room(p_goal, p_v, p_card);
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
