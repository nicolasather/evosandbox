-- Races of three and more (lib/online/crowd.ts). Beside the race of two, which stays as it is: a crowd has one row for the race and one for each seat.
-- Whoever arrives has a place at once; the others race on until all have arrived or left, or the time is up. Then the crafts that were left decide.
-- As before: no names, addresses or lasting ids. A seat is a number and a random key that live as long as the race.
create table public.online_crowds (
  id uuid primary key default gen_random_uuid(),
  code text unique,                       -- null: open to anybody who looks for a crowd
  v text not null, goal jsonb not null, round smallint not null default 1,
  status text not null default 'waiting' check (status in ('waiting','playing','done')),
  most smallint not null, was smallint,   -- so many fit; again with the same people: so many raced before, the race starts by itself when they are all back
  opens_at timestamptz,                   -- strangers: from the third one on the clock runs, until then more may come
  hints smallint not null default 0, hint_by smallint, hint_at timestamptz,
  created_at timestamptz not null default now(), starts_at timestamptz, ended_at timestamptz, next_id uuid
);
create table public.online_crowd_seats (
  crowd uuid not null references public.online_crowds (id) on delete cascade, no smallint not null,
  key uuid not null default gen_random_uuid(), card jsonb not null default '{}',
  made smallint not null default 0, "left" smallint, seen timestamptz not null default clock_timestamp(), gone boolean not null default false, swap boolean not null default false,
  claim timestamptz,                      -- when a claim came in; it counts once the referee has checked it
  arrived timestamptz, final smallint,    -- proven: there at that moment; crafts left when the time was up
  pace smallint,                          -- the warm-up, as in 0003
  primary key (crowd, no)
);
create index online_crowds_status on public.online_crowds (status, created_at);
alter table public.online_crowds enable row level security;
alter table public.online_crowd_seats enable row level security;
revoke all on public.online_crowds, public.online_crowd_seats from anon, authenticated;
grant all on public.online_crowds, public.online_crowd_seats to service_role;

create function public.online_crowd_ends(c public.online_crowds) returns timestamptz language sql stable set search_path = '' as
$$ select c.starts_at + make_interval(secs => coalesce((c.goal->>'s')::int, 600)) $$;

-- Everybody with a place: who arrived, in that order; then who has the fewest crafts left; whoever went away comes last. Equal ones share a place.
create function public.online_crowd_places(p_crowd uuid) returns table (no smallint, place bigint, ties bigint) language sql stable set search_path = '' as $$
  with s as (select x.no, case when x.arrived is not null then 0 when x.gone then 2 else 1 end as kind, x.arrived,
      case when x.arrived is null and not x.gone then coalesce(case when c.status = 'done' then coalesce(x.final, 9999) else x."left" end, 9999) end as rest
    from public.online_crowd_seats x join public.online_crowds c on c.id = x.crowd where x.crowd = p_crowd)
  select s.no, rank() over (order by s.kind, s.arrived, s.rest), count(*) over (partition by s.kind, s.arrived, s.rest) from s $$;

create function public.online_crowd_state(c public.online_crowds, p_no int) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'match', c.id, 'key', m.key, 'crowd', true, 'seat', p_no, 'status', c.status, 'code', c.code, 'round', c.round, 'rung', c.goal->'rung', 'limit', coalesce((c.goal->>'s')::int, 600) * 1000,
    'target', case when c.status = 'waiting' then null else c.goal->'t' end, 'path', case when c.status = 'waiting' then null else c.goal->'n' end, 'kit', case when c.status = 'waiting' then '[]'::jsonb else coalesce(c.goal->'kit', '[]') end,
    'most', c.most, 'host', c.code is not null and p_no = (select min(x.no) from public.online_crowd_seats x where x.crowd = c.id and not x.gone),
    'opensIn', round(extract(epoch from c.opens_at - clock_timestamp()) * 1000), 'startsIn', round(extract(epoch from c.starts_at - clock_timestamp()) * 1000),
    'took', round(extract(epoch from coalesce(m.arrived, c.ended_at) - c.starts_at) * 1000),
    'hints', c.hints, 'hintMine', c.hint_by = p_no, 'hintIn', greatest(0, round(extract(epoch from coalesce(c.hint_at + interval '15 seconds', c.starts_at + interval '30 seconds') - clock_timestamp()) * 1000)),
    'swapMine', m.swap,
    'players', (select jsonb_agg(jsonb_build_object('no', s.no, 'left', case when s.arrived is not null then 0 else s."left" end, 'made', s.made, 'place', p.place, 'ties', p.ties, 'card', s.card, 'gone', s.gone, 'swap', s.swap,
        'took', round(extract(epoch from s.arrived - c.starts_at) * 1000), 'quiet', c.status = 'playing' and s.arrived is null and not s.gone and s.seen < clock_timestamp() - interval '10 seconds') order by s.no)
      from public.online_crowd_seats s join public.online_crowd_places(c.id) p on p.no = s.no where s.crowd = c.id))
  from public.online_crowd_seats m where m.crowd = c.id and m.no = p_no $$;

create function public.online_crowd_start(p_id uuid) returns void language sql set search_path = '' as $$
  update public.online_crowds set status = 'playing', starts_at = clock_timestamp() + public.online_lead(goal) where id = p_id and status = 'waiting' $$;

-- A crowd that waits: whoever has not been heard from goes; from the third on the clock runs; when it is over, or when everybody is there, it starts.
create function public.online_crowd_wait(p_id uuid) returns void language plpgsql set search_path = '' as $$
declare c public.online_crowds; n int;
begin
  select * into c from public.online_crowds where id = p_id and status = 'waiting' for update;
  if c.id is null then return; end if;
  delete from public.online_crowd_seats where crowd = c.id and seen < clock_timestamp() - case when c.code is null then interval '8 seconds' else interval '90 seconds' end;
  select count(*) into n from public.online_crowd_seats where crowd = c.id;
  if n = 0 then delete from public.online_crowds where id = c.id; return; end if;
  if c.code is null then
    if n < 3 then update public.online_crowds set opens_at = null where id = c.id and opens_at is not null;
    elsif c.opens_at is null then update public.online_crowds set opens_at = clock_timestamp() + interval '15 seconds' where id = c.id returning * into c; end if;
    if n >= c.most or (n >= 3 and c.opens_at <= clock_timestamp()) then perform public.online_crowd_start(c.id); end if;
  elsif c.was >= 3 and n >= c.was then perform public.online_crowd_start(c.id); end if;
end $$;

create function public.online_crowd_sit(p_id uuid, p_card jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare c public.online_crowds; k smallint;
begin
  insert into public.online_crowd_seats (crowd, no, card) select p_id, coalesce(max(no), 0) + 1, p_card from public.online_crowd_seats where crowd = p_id returning no into k;
  perform public.online_crowd_wait(p_id);
  select * into c from public.online_crowds where id = p_id;
  return public.online_crowd_state(c, k);
end $$;

create function public.online_crowd_open(p_goal jsonb, p_v text, p_code text, p_card jsonb, p_most int) returns jsonb language plpgsql set search_path = '' as $$
declare i uuid;
begin
  delete from public.online_crowds where created_at < now() - interval '2 hours';
  if (select count(*) from public.online_crowd_seats s join public.online_crowds c on c.id = s.crowd where c.status <> 'done') >= 300 then return jsonb_build_object('error', 'full'); end if;
  insert into public.online_crowds (goal, v, code, most) values (p_goal, p_v, p_code, p_most) returning id into i;
  return public.online_crowd_sit(i, p_card);
end $$;

-- One lock for every way into a race (the same as for two): people who press at the same instant meet.
create function public.online_crowd_find(p_goal jsonb, p_v text, p_card jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare i uuid;
begin
  perform pg_advisory_xact_lock(7001);
  for i in select id from public.online_crowds where status = 'waiting' and code is null loop perform public.online_crowd_wait(i); end loop;
  select c.id into i from public.online_crowds c where c.status = 'waiting' and c.code is null and c.v = p_v and c.goal->>'rung' = p_goal->>'rung'
    and (select count(*) from public.online_crowd_seats s where s.crowd = c.id) < c.most order by c.created_at limit 1;
  if i is not null then return public.online_crowd_sit(i, p_card); end if;
  return public.online_crowd_open(p_goal, p_v, null, p_card, 8);
end $$;

create function public.online_crowd_room(p_goal jsonb, p_v text, p_card jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare c text; abc constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  perform pg_advisory_xact_lock(7001);
  loop
    select string_agg(substr(abc, 1 + floor(random() * length(abc))::int, 1), '') into c from generate_series(1, 5);
    exit when not exists (select 1 from public.online_matches where code = c) and not exists (select 1 from public.online_crowds where code = c);
  end loop;
  return public.online_crowd_open(p_goal, p_v, c, p_card, 30);
end $$;

-- A code belongs to a room of two or to one of many: whoever types it need not know.
create function public.online_enter(p_code text, p_v text, p_card jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare c public.online_crowds;
begin
  perform pg_advisory_xact_lock(7001);
  select * into c from public.online_crowds where code = upper(p_code);
  if c.id is null then return public.online_join(p_code, p_v, p_card); end if;
  if c.status <> 'waiting' then return jsonb_build_object('error', 'begun'); end if;
  if c.v <> p_v then return jsonb_build_object('error', 'versions'); end if;
  if (select count(*) from public.online_crowd_seats where crowd = c.id) >= c.most then return jsonb_build_object('error', 'packed'); end if;
  return public.online_crowd_sit(c.id, p_card);
end $$;

-- Is it over? Everybody has arrived or left, or only one is still there; or the time is up and whoever is there has shown what was left (or had six seconds for it).
create function public.online_crowd_settle(p_id uuid) returns public.online_crowds language plpgsql set search_path = '' as $$
declare c public.online_crowds; n constant timestamptz := clock_timestamp(); here int; racing int; there int; checking int;
begin
  select * into c from public.online_crowds where id = p_id;
  if c.status <> 'playing' then return c; end if;
  select count(*) filter (where s.arrived is null and not s.gone and s.seen > n - interval '30 seconds'), count(*) filter (where s.arrived is not null), count(*) filter (where s.claim is not null and s.arrived is null and s.claim > n - interval '5 seconds'),
      count(*) filter (where s.arrived is null and not s.gone and s.final is null and s.seen > n - interval '30 seconds')
    into racing, there, checking, here from public.online_crowd_seats s where s.crowd = c.id;
  if checking > 0 then return c; end if;
  if racing = 0 or (racing = 1 and there = 0) or (n >= public.online_crowd_ends(c) and (here = 0 or n >= public.online_crowd_ends(c) + interval '6 seconds')) then
    select * into c from public.online_crowds where id = p_id for update;
    if c.status = 'playing' then
      update public.online_crowd_seats set gone = true where crowd = c.id and online_crowd_seats.arrived is null and seen <= n - interval '30 seconds';
      -- before the time is up nobody has shown anything: whoever is left alone has won
      update public.online_crowd_seats set final = coalesce(final, case when n < public.online_crowd_ends(c) then "left" end) where crowd = c.id;
      update public.online_crowds set status = 'done', ended_at = least(greatest(n, starts_at), public.online_crowd_ends(c)) where id = c.id returning * into c;
    end if;
  end if;
  return c;
end $$;

create function public.online_crowd_tick(p_match uuid, p_key uuid, p_made int, p_left int) returns jsonb language plpgsql set search_path = '' as $$
declare k smallint; c public.online_crowds;
begin
  perform 1 from public.online_crowds where id = p_match for update; -- always the race before a seat of it
  update public.online_crowd_seats set seen = clock_timestamp(), made = least(greatest(coalesce(p_made, made), 0), 999), "left" = least(greatest(coalesce(p_left, "left"), 0), 9999)
    where crowd = p_match and key = p_key and not gone returning no into k;
  if k is null then return jsonb_build_object('error', 'gone'); end if;
  perform public.online_crowd_wait(p_match);
  c := public.online_crowd_settle(p_match); -- (a statement of its own: the next one has to see what it changed)
  return public.online_crowd_state(c, k);
end $$;

create function public.online_crowd_begin(p_match uuid, p_key uuid) returns jsonb language plpgsql set search_path = '' as $$
declare k smallint; c public.online_crowds;
begin
  perform 1 from public.online_crowds where id = p_match for update;
  select no into k from public.online_crowd_seats where crowd = p_match and key = p_key and not gone; if k is null then return jsonb_build_object('error', 'gone'); end if;
  perform public.online_crowd_wait(p_match);
  if (select count(*) >= 3 and min(no) = k from public.online_crowd_seats where crowd = p_match) and exists (select 1 from public.online_crowds where id = p_match and code is not null) then perform public.online_crowd_start(p_match); end if;
  select * into c from public.online_crowds where id = p_match;
  return public.online_crowd_state(c, k);
end $$;

-- Anybody may ask, everybody gets one: thirty seconds after the start, then fifteen seconds after the last (as often as two get one who both ask).
create function public.online_crowd_hint(p_match uuid, p_key uuid) returns jsonb language plpgsql set search_path = '' as $$
declare k smallint; c public.online_crowds; n constant timestamptz := clock_timestamp();
begin
  select no into k from public.online_crowd_seats where crowd = p_match and key = p_key and not gone; if k is null then return jsonb_build_object('error', 'gone'); end if;
  update public.online_crowds x set hints = hints + 1, hint_by = k, hint_at = n where id = p_match and status = 'playing' and n < public.online_crowd_ends(x)
    and n >= coalesce(hint_at + interval '14.7 seconds', starts_at + interval '29.7 seconds');
  select * into c from public.online_crowds where id = p_match;
  return public.online_crowd_state(c, k);
end $$;

-- Another item when more than half of them want one, once, in the first thirty seconds.
create function public.online_crowd_swap(p_match uuid, p_key uuid, p_goal jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare k smallint; c public.online_crowds; n constant timestamptz := clock_timestamp();
begin
  select * into c from public.online_crowds where id = p_match for update;
  select no into k from public.online_crowd_seats where crowd = p_match and key = p_key and not gone; if k is null then return jsonb_build_object('error', 'gone'); end if;
  if c.status = 'playing' and c.round = 1 and n between c.starts_at and c.starts_at + interval '31 seconds' and not exists (select 1 from public.online_crowd_seats where crowd = c.id and claim is not null) then
    update public.online_crowd_seats set swap = true where crowd = c.id and no = k;
    if (select count(*) filter (where swap) * 2 > count(*) from public.online_crowd_seats where crowd = c.id and not gone) then
      update public.online_crowd_seats set made = 0, "left" = null, final = null where crowd = c.id;
      update public.online_crowds set goal = p_goal, round = 2, starts_at = n + public.online_lead(p_goal), hints = 0, hint_by = null, hint_at = null where id = c.id returning * into c;
    end if;
  end if;
  return public.online_crowd_state(c, k);
end $$;

create function public.online_crowd_look(p_match uuid, p_key uuid, p_claim boolean) returns jsonb language plpgsql set search_path = '' as $$
declare c public.online_crowds;
begin
  select * into c from public.online_crowds where id = p_match;
  if not exists (select 1 from public.online_crowd_seats where crowd = p_match and key = p_key and not gone) then return jsonb_build_object('error', 'gone'); end if;
  if p_claim and c.status = 'playing' and clock_timestamp() >= c.starts_at then update public.online_crowd_seats set claim = coalesce(claim, clock_timestamp()), seen = clock_timestamp() where crowd = p_match and key = p_key; end if;
  return jsonb_build_object('v', c.v, 'goal', c.goal, 'round', c.round);
end $$;

create function public.online_crowd_claim(p_match uuid, p_key uuid, p_made int, p_round int, p_true boolean) returns jsonb language plpgsql set search_path = '' as $$
declare s public.online_crowd_seats; c public.online_crowds; n constant timestamptz := clock_timestamp();
begin
  select * into c from public.online_crowds where id = p_match for update;
  select * into s from public.online_crowd_seats where crowd = p_match and key = p_key and not gone; if s.no is null then return jsonb_build_object('error', 'gone'); end if;
  if not p_true or c.round <> p_round then
    update public.online_crowd_seats set claim = null where crowd = c.id and no = s.no;
    return public.online_crowd_state(c, s.no) || jsonb_build_object('refused', not p_true);
  end if;
  if c.status = 'playing' and s.arrived is null and s.claim >= c.starts_at then
    if s.claim >= public.online_crowd_ends(c) then update public.online_crowd_seats set claim = null, final = 0, "left" = 0 where crowd = c.id and no = s.no; -- a moment too late
    elsif exists (select 1 from public.online_crowd_seats o where o.crowd = c.id and o.no <> s.no and o.arrived is null and o.claim < s.claim and o.claim > n - interval '5 seconds') then
      return public.online_crowd_state(c, s.no); -- somebody was quicker and is still being checked: ask again in a moment
    else update public.online_crowd_seats set arrived = claim, "left" = 0, made = least(p_made, 999) where crowd = c.id and no = s.no; end if;
  end if;
  c := public.online_crowd_settle(c.id);
  return public.online_crowd_state(c, s.no);
end $$;

create function public.online_crowd_final(p_match uuid, p_key uuid, p_round int, p_left int) returns jsonb language plpgsql set search_path = '' as $$
declare k smallint; c public.online_crowds;
begin
  select * into c from public.online_crowds where id = p_match for update;
  update public.online_crowd_seats set seen = clock_timestamp(), final = case when c.status = 'playing' and c.round = p_round and clock_timestamp() >= public.online_crowd_ends(c) then coalesce(final, least(p_left, 9998), 9998) else final end
    where crowd = p_match and key = p_key and not gone returning no into k;
  if k is null then return jsonb_build_object('error', 'gone'); end if;
  c := public.online_crowd_settle(p_match); -- (a statement of its own: the next one has to see what it changed)
  return public.online_crowd_state(c, k);
end $$;

create function public.online_crowd_leave(p_match uuid, p_key uuid) returns jsonb language plpgsql set search_path = '' as $$
declare c public.online_crowds;
begin
  select * into c from public.online_crowds where id = p_match for update;
  if c.status = 'waiting' then
    delete from public.online_crowd_seats where crowd = c.id and key = p_key; perform public.online_crowd_wait(c.id);
  elsif c.status = 'playing' then
    update public.online_crowd_seats set gone = true, claim = null where crowd = c.id and key = p_key and arrived is null; perform public.online_crowd_settle(c.id);
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- Again with the same people: the first to ask opens the next room, the others sit down in it. It starts by itself once as many are back as raced to the end.
create function public.online_crowd_again(p_match uuid, p_key uuid, p_goal jsonb, p_v text, p_card jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare c public.online_crowds; x public.online_crowds; r jsonb;
begin
  perform pg_advisory_xact_lock(7001);
  select o.* into c from public.online_crowds o join public.online_crowd_seats s on s.crowd = o.id where o.id = p_match and s.key = p_key and not s.gone and (o.status = 'done' or s.arrived is not null) for update of o;
  if c.id is null then return jsonb_build_object('error', 'gone'); end if;
  select * into x from public.online_crowds where id = c.next_id;
  if x.status = 'waiting' then
    if x.v <> p_v then return jsonb_build_object('error', 'versions'); end if;
    return public.online_crowd_sit(x.id, p_card);
  elsif x.status = 'playing' then return jsonb_build_object('error', 'begun'); end if;
  r := public.online_crowd_room(p_goal, p_v, p_card);
  if r ? 'match' then
    update public.online_crowds set was = (select count(*) from public.online_crowd_seats where crowd = c.id and not gone) where id = (r->>'match')::uuid;
    update public.online_crowds set next_id = (r->>'match')::uuid where id = c.id;
  end if;
  return r;
end $$;

create function public.online_crowd_asked(p_match uuid, p_key uuid) returns jsonb language sql stable set search_path = '' as $$
  select coalesce((select jsonb_build_object('rung', c.goal->'rung') from public.online_crowds c join public.online_crowd_seats s on s.crowd = c.id where c.id = p_match and s.key = p_key), '{}') $$;

-- The hand in the warm-up, ranked among everybody's (0003), for a seat of a crowd.
create function public.online_crowd_pace(p_match uuid, p_key uuid, p_ms int) returns jsonb language plpgsql set search_path = '' as $$
declare s smallint := least(greatest(round(p_ms / 10.0), 12), 300); old smallint; quicker bigint; everyone bigint;
begin
  perform pg_advisory_xact_lock(7002);
  select pace into old from public.online_crowd_seats where crowd = p_match and key = p_key; if not found then return jsonb_build_object('error', 'gone'); end if;
  if old is distinct from s then
    if old is not null then update public.online_pace set n = greatest(n - 1, 0) where step = old; end if;
    insert into public.online_pace as p (step, n) values (s, 1) on conflict (step) do update set n = p.n + 1;
    update public.online_crowd_seats set pace = s where crowd = p_match and key = p_key;
  end if;
  select coalesce(sum(n) filter (where step < s), 0), coalesce(sum(n), 0) into quicker, everyone from public.online_pace;
  return jsonb_build_object('place', quicker + 1, 'of', everyone);
end $$;

do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'online\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;
