-- THE DAILY ITEM of the Online tab: one item a day, the same for everybody, from 00:00 UTC (data/online/daily.json says which).
-- To be applied only once the owner has approved the words for it on /privacy and /terms.
-- A row is one player's first try on one day: a random id made in their browser, when they began, and, once the referee has checked the crafts,
-- how long it took, how many crafts, the score and the picture they wear. No names. Rows older than 30 days go when somebody next begins a day.
create table public.online_daily (
  day date not null,
  id uuid not null,
  started_at timestamptz not null default now(),
  took integer check (took between 0 and 1200000),
  made integer check (made between 0 and 900),
  score integer check (score between 100 and 1000),
  face text check (face ~ '^[a-z0-9:_-]{1,60}$'),
  done boolean not null default false,
  primary key (day, id)
);
create index online_daily_order on public.online_daily (day, score desc, took, id) where score is not null;
alter table public.online_daily enable row level security;
revoke all on public.online_daily from anon, authenticated;
grant all on public.online_daily to service_role;

-- What a player sees of a day: their own result, their place, and the best hundred. Nobody else's id leaves the server, only four letters made from it.
create function public.online_daily_view(p_id uuid, p_day date) returns jsonb
language plpgsql stable set search_path = '' as $$
declare me public.online_daily; players bigint; place bigint; top jsonb;
begin
  select * into me from public.online_daily d where d.day = p_day and d.id = p_id;
  select count(*) into players from public.online_daily d where d.day = p_day and d.score is not null;
  if me.score is not null then
    select count(*) + 1 into place from public.online_daily d where d.day = p_day and d.score is not null and (d.score > me.score or (d.score = me.score and d.took < me.took));
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('place', t.place, 'tag', t.tag, 'score', t.score, 'took', t.took, 'made', t.made, 'face', t.face, 'me', t.me) order by t.place, t.tag), '[]'::jsonb) into top
    from (select rank() over (order by d.score desc, d.took) as place, upper(translate(substr(md5(d.id::text), 1, 4), '0123456789', 'ghijklmnop')) as tag, d.score, d.took, d.made, d.face, d.id = p_id as me
          from public.online_daily d where d.day = p_day and d.score is not null order by d.score desc, d.took, d.id limit 100) t;
  return jsonb_build_object('day', p_day, 'begun', me.id is not null, 'done', coalesce(me.done, false), 'ago', floor(extract(epoch from now() - me.started_at) * 1000)::bigint,
    'score', me.score, 'took', me.took, 'made', me.made, 'players', players, 'place', place, 'top', top);
end $$;

-- "Play": the clock of this player's only ranked try of today starts, or goes on.
create function public.online_daily_start(p_id uuid) returns jsonb
language plpgsql set search_path = '' as $$
declare today date := (now() at time zone 'utc')::date;
begin
  delete from public.online_daily where day < today - 30;
  -- a ceiling on the table: past it nobody new is written down
  if (select count(*) from public.online_daily where day = today) < 50000 then
    insert into public.online_daily (day, id) values (today, p_id) on conflict do nothing;
  end if;
  return public.online_daily_view(p_id, today);
end $$;

-- The crafts were checked by the referee: the clock is the server's own. 1,000 points, 40 less for each craft too many, one less for each second,
-- never under 100; after 20 minutes there is no score. `p_over`: crafts more than the shortest way that is known; null: it was given up.
create function public.online_daily_done(p_id uuid, p_day date, p_made int, p_over int, p_face text) returns jsonb
language plpgsql set search_path = '' as $$
declare me public.online_daily; ms bigint;
begin
  select * into me from public.online_daily d where d.day = p_day and d.id = p_id for update;
  if me.id is null then return jsonb_build_object('error', 'gone'); end if;
  if not me.done then
    ms := floor(extract(epoch from now() - me.started_at) * 1000);
    if p_over is null or ms > 1205000 then
      update public.online_daily set done = true where day = p_day and id = p_id;
    else
      update public.online_daily set done = true, took = least(ms, 1200000), made = p_made, face = p_face,
        score = greatest(100, 1000 - 40 * greatest(0, p_over) - (least(ms, 1200000) / 1000)::int) where day = p_day and id = p_id;
    end if;
  end if;
  return public.online_daily_view(p_id, p_day);
end $$;

-- "Remove my daily results"
create function public.online_daily_forget(p_id uuid) returns jsonb
language plpgsql set search_path = '' as $$
begin
  delete from public.online_daily where id = p_id;
  return jsonb_build_object('left', true);
end $$;

revoke all on function public.online_daily_view(uuid, date), public.online_daily_start(uuid), public.online_daily_done(uuid, date, int, int, text), public.online_daily_forget(uuid) from public, anon, authenticated;
grant execute on function public.online_daily_view(uuid, date), public.online_daily_start(uuid), public.online_daily_done(uuid, date, int, int, text), public.online_daily_forget(uuid) to service_role;
