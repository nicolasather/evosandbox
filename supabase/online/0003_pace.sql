-- How quick a hand is in the warm-up, beside everybody else's. Only counts in steps of 10 ms: no player, no name, no match is kept with them.
-- A seat has one entry, moved while the hand warms up. A percentage is only ever worked out from what is counted here.
create table public.online_pace (step smallint primary key check (step between 12 and 300), n integer not null default 0 check (n >= 0));
alter table public.online_pace enable row level security;
alter table public.online_matches add column pace1 smallint, add column pace2 smallint;

create function public.online_pace(p_match uuid, p_key uuid, p_ms int) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.online_matches; s smallint := least(greatest(round(p_ms / 10.0), 12), 300); old smallint; quicker bigint; everyone bigint;
begin
  select * into m from public.online_matches where id = p_match and p_key in (key1, key2) for update;
  if m.id is null then return jsonb_build_object('error', 'gone'); end if;
  old := case when m.key1 = p_key then m.pace1 else m.pace2 end;
  if old is distinct from s then
    perform pg_advisory_xact_lock(7002);
    if old is not null then update public.online_pace set n = greatest(n - 1, 0) where step = old; end if;
    insert into public.online_pace as p (step, n) values (s, 1) on conflict (step) do update set n = p.n + 1;
    if m.key1 = p_key then update public.online_matches set pace1 = s where id = m.id; else update public.online_matches set pace2 = s where id = m.id; end if;
  end if;
  select coalesce(sum(n) filter (where step < s), 0), coalesce(sum(n), 0) into quicker, everyone from public.online_pace;
  return jsonb_build_object('place', quicker + 1, 'of', everyone);
end $$;

revoke all on public.online_pace from anon, authenticated;
grant all on public.online_pace to service_role;
revoke all on function public.online_pace(uuid, uuid, int) from public, anon, authenticated;
grant execute on function public.online_pace(uuid, uuid, int) to service_role;
