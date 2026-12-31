-- Crates and dust are gone again: a race is won at the bench alone. Whoever is handed pieces to start with gets ten seconds to look at them, not six.
drop function public.online_dust(uuid, uuid);

create function public.online_lead(goal jsonb) returns interval language sql immutable set search_path = '' as
$$ select case when jsonb_array_length(coalesce(goal->'kit', '[]')) > 0 then interval '10 seconds' else interval '6 seconds' end $$;

create or replace function public.online_seat(p_id uuid, p_card jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches;
begin
  update public.online_matches set status = 'playing', key2 = gen_random_uuid(), seen2 = clock_timestamp(), card2 = p_card,
    starts_at = clock_timestamp() + public.online_lead(goal)
    where id = p_id and status = 'waiting' returning * into m;
  return public.online_state(m, 2);
end $$;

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
    'swapMine', case seat when 1 then m.swap1 else m.swap2 end, 'swapTheirs', case seat when 1 then m.swap2 else m.swap1 end)
  || jsonb_build_object(
    'face', case seat when 1 then m.face2 else m.face1 end, 'faceFor', round(extract(epoch from clock_timestamp() - case seat when 1 then m.face2_at else m.face1_at end) * 1000),
    'startsIn', round(extract(epoch from m.starts_at - clock_timestamp()) * 1000),
    'took', round(extract(epoch from m.ended_at - m.starts_at) * 1000))
$$;

create or replace function public.online_peek(p_match uuid, p_key uuid) returns jsonb language sql stable set search_path = '' as $$
  select coalesce((select jsonb_build_object('v', m.v, 'goal', m.goal, 'round', m.round, 'ms', round(extract(epoch from clock_timestamp() - m.starts_at) * 1000))
    from public.online_matches m where m.id = p_match and p_key in (m.key1, m.key2)), '{"error":"gone"}') $$;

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
      update public.online_matches set goal = p_goal, round = 2, starts_at = n + public.online_lead(p_goal), made1 = 0, made2 = 0, left1 = null, left2 = null,
        hints = 0, hint_by = null, hint1 = null, hint2 = null, final1 = null, final2 = null where id = m.id returning * into m;
    end if;
  end if;
  return public.online_state(m, s);
end $$;

create or replace function public.online_again(p_match uuid, p_key uuid, p_goal jsonb, p_v text, p_card jsonb) returns jsonb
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

alter table public.online_matches
  drop column gift1, drop column gift2, drop column dust1, drop column dust2, drop column dust1_at, drop column dust2_at;

do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'online\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;
