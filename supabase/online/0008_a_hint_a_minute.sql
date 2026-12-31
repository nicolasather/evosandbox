-- A hint a minute (31/12/2026, asked for by the owner): each player may ask once in sixty seconds, the first time a minute after the start, so at most nine
-- times in ten minutes, and gets at most eighteen, those the other one asked for among them. The clock runs from the minute a hint was due, not from the
-- moment it was asked for a little early, and none is given in the very last second: nobody can squeeze in a tenth.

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
    'hintIn', greatest(0, round(extract(epoch from coalesce(case seat when 1 then m.hint1 else m.hint2 end, m.starts_at) + interval '60 seconds' - clock_timestamp()) * 1000)),
    'swapMine', case seat when 1 then m.swap1 else m.swap2 end, 'swapTheirs', case seat when 1 then m.swap2 else m.swap1 end)
  || jsonb_build_object(
    'face', case seat when 1 then m.face2 else m.face1 end, 'faceFor', round(extract(epoch from clock_timestamp() - case seat when 1 then m.face2_at else m.face1_at end) * 1000),
    'startsIn', round(extract(epoch from m.starts_at - clock_timestamp()) * 1000),
    'took', round(extract(epoch from m.ended_at - m.starts_at) * 1000))
$$;

create or replace function public.online_hint(p_match uuid, p_key uuid) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; s int; n constant timestamptz := clock_timestamp();
begin
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  s := case when m.key1 = p_key then 1 else 2 end;
  if m.status = 'playing' and n < public.online_ends(m) - interval '1 second' and n >= coalesce(case s when 1 then m.hint1 else m.hint2 end, m.starts_at) + interval '59.7 seconds' then
    update public.online_matches set hints = hints + 1, hint_by = s, hint1 = case s when 1 then greatest(n, coalesce(hint1, starts_at) + interval '60 seconds') else hint1 end, hint2 = case s when 2 then greatest(n, coalesce(hint2, starts_at) + interval '60 seconds') else hint2 end where id = m.id returning * into m;
  end if;
  return public.online_state(m, s);
end $$;

-- A crowd: everybody gets what anybody asks for, half a minute after the last one, as often as two get one who both ask; whoever asked last waits a minute.
-- So nobody asks more than nine times in ten minutes, nor gets more than eighteen, however many they are.
create function public.online_crowd_hint_from(c public.online_crowds, p_no int) returns timestamptz language sql stable set search_path = '' as
$$ select coalesce(c.hint_at + case when c.hint_by = p_no then interval '60 seconds' else interval '30 seconds' end, c.starts_at + interval '60 seconds') $$;
revoke execute on function public.online_crowd_hint_from(public.online_crowds, int) from public, anon, authenticated;
grant execute on function public.online_crowd_hint_from(public.online_crowds, int) to service_role;

create or replace function public.online_crowd_state(c public.online_crowds, p_no int) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'match', c.id, 'key', m.key, 'crowd', true, 'seat', p_no, 'status', c.status, 'code', c.code, 'round', c.round, 'rung', c.goal->'rung', 'limit', coalesce((c.goal->>'s')::int, 600) * 1000,
    'target', case when c.status = 'waiting' then null else c.goal->'t' end, 'path', case when c.status = 'waiting' then null else c.goal->'n' end, 'kit', case when c.status = 'waiting' then '[]'::jsonb else coalesce(c.goal->'kit', '[]') end,
    'most', c.most, 'host', c.code is not null and p_no = (select min(x.no) from public.online_crowd_seats x where x.crowd = c.id and not x.gone),
    'opensIn', round(extract(epoch from c.opens_at - clock_timestamp()) * 1000), 'startsIn', round(extract(epoch from c.starts_at - clock_timestamp()) * 1000),
    'took', round(extract(epoch from coalesce(m.arrived, c.ended_at) - c.starts_at) * 1000),
    'hints', c.hints, 'hintMine', c.hint_by = p_no, 'hintIn', greatest(0, round(extract(epoch from public.online_crowd_hint_from(c, p_no) - clock_timestamp()) * 1000)),
    'swapMine', m.swap,
    'players', (select jsonb_agg(jsonb_build_object('no', s.no, 'left', case when s.arrived is not null then 0 else s."left" end, 'made', s.made, 'place', p.place, 'ties', p.ties, 'card', s.card, 'gone', s.gone, 'swap', s.swap,
        'took', round(extract(epoch from s.arrived - c.starts_at) * 1000), 'quiet', c.status = 'playing' and s.arrived is null and not s.gone and s.seen < clock_timestamp() - interval '10 seconds') order by s.no)
      from public.online_crowd_seats s join public.online_crowd_places(c.id) p on p.no = s.no where s.crowd = c.id))
  from public.online_crowd_seats m where m.crowd = c.id and m.no = p_no $$;

create or replace function public.online_crowd_hint(p_match uuid, p_key uuid) returns jsonb language plpgsql set search_path = '' as $$
declare k smallint; c public.online_crowds; n constant timestamptz := clock_timestamp();
begin
  select no into k from public.online_crowd_seats where crowd = p_match and key = p_key and not gone; if k is null then return jsonb_build_object('error', 'gone'); end if;
  update public.online_crowds x set hints = hints + 1, hint_by = k, hint_at = greatest(n, public.online_crowd_hint_from(x, k)) where id = p_match and status = 'playing' and n < public.online_crowd_ends(x) - interval '1 second'
    and n >= public.online_crowd_hint_from(x, k) - interval '0.3 seconds';
  select * into c from public.online_crowds where id = p_match;
  return public.online_crowd_state(c, k);
end $$;
