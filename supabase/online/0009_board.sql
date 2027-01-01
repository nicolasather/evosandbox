-- The leaderboard of the Online tab and "only N% of players have more" in the Archive.
-- Applied after the owner approved the new Privacy and Terms text (01/01/2027).
-- A row is a random id made in the player's browser, how many things they hold, their online points and when they last looked. No names.
-- Nothing is proved: the numbers are what the browser says they are.
create table public.online_board (
  id uuid primary key,
  finds integer not null check (finds between 0 and 5000000),
  points integer not null check (points between 0 and 99999),
  seen_at timestamptz not null default now()
);
create index online_board_order on public.online_board (points desc, finds desc, id);
create index online_board_finds on public.online_board (finds);
alter table public.online_board enable row level security;
revoke all on public.online_board from anon, authenticated;
grant all on public.online_board to service_role;

-- Puts the player's numbers on the board and answers where that leaves them. A player is shown as four letters made from the id,
-- never the id itself, which is what lets its holder change the row.
create function public.online_board(p_id uuid, p_finds int, p_points int) returns jsonb
language plpgsql set search_path = '' as $$
declare players bigint; place bigint; more bigint; top jsonb;
begin
  -- a ceiling on the table: past it nobody new is written down
  if (select count(*) from public.online_board) < 200000 or exists (select 1 from public.online_board where id = p_id) then
    insert into public.online_board (id, finds, points) values (p_id, p_finds, p_points)
      on conflict (id) do update set finds = excluded.finds, points = excluded.points, seen_at = now();
  end if;
  select count(*) into players from public.online_board;
  select count(*) + 1 into place from public.online_board b where b.points > p_points or (b.points = p_points and b.finds > p_finds);
  select count(*) into more from public.online_board b where b.finds > p_finds;
  select coalesce(jsonb_agg(jsonb_build_object('place', t.place, 'tag', t.tag, 'points', t.points, 'finds', t.finds, 'me', t.me) order by t.place), '[]'::jsonb) into top
    from (select rank() over (order by b.points desc, b.finds desc) as place, upper(translate(substr(md5(b.id::text), 1, 4), '0123456789', 'ghijklmnop')) as tag, b.points, b.finds, b.id = p_id as me
          from public.online_board b order by b.points desc, b.finds desc, b.id limit 100) t;
  return jsonb_build_object('players', players, 'place', place, 'more', more, 'tag', upper(translate(substr(md5(p_id::text), 1, 4), '0123456789', 'ghijklmnop')), 'top', top);
end $$;

-- "Leave the leaderboard": the row goes.
create function public.online_unboard(p_id uuid) returns jsonb
language plpgsql set search_path = '' as $$
begin
  delete from public.online_board where id = p_id;
  return jsonb_build_object('left', true);
end $$;

revoke all on function public.online_board(uuid, int, int), public.online_unboard(uuid) from public, anon, authenticated;
grant execute on function public.online_board(uuid, int, int), public.online_unboard(uuid) to service_role;
