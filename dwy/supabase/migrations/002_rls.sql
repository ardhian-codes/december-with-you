-- December, With You. — 002 RLS + server functions
alter table public.profiles enable row level security;
alter table public.letters enable row level security;
alter table public.incoming_letters enable row level security;
alter table public.memories enable row level security;
alter table public.songs enable row level security;
alter table public.reasons enable row level security;
alter table public.surprises enable row level security;
alter table public.time_capsules enable row level security;

-- Role helper (security definer so it can read profiles without recursion)
create or replace function public.app_role() returns text
language sql stable security definer set search_path = public as
$$ select role from public.profiles where id = auth.uid() $$;
revoke all on function public.app_role() from public, anon;
grant execute on function public.app_role() to authenticated;

-- profiles: each user reads only their own row. Nobody edits via the API.
create policy "own profile" on public.profiles for select to authenticated using (id = auth.uid());

-- letters (Ian -> Aza)
create policy "ian manages letters" on public.letters for all to authenticated
  using (public.app_role() = 'ian') with check (public.app_role() = 'ian');
create policy "aza reads published letters" on public.letters for select to authenticated
  using (is_published = true and public.app_role() = 'aza');

-- incoming_letters (Aza -> Ian): Aza can only insert, only Ian can read/update/delete
create policy "aza sends letters" on public.incoming_letters for insert to authenticated
  with check (public.app_role() = 'aza' and sender_id = auth.uid() and is_read = false);
create policy "ian reads inbox" on public.incoming_letters for select to authenticated
  using (public.app_role() = 'ian');
create policy "ian marks read" on public.incoming_letters for update to authenticated
  using (public.app_role() = 'ian') with check (public.app_role() = 'ian');
create policy "ian deletes inbox" on public.incoming_letters for delete to authenticated
  using (public.app_role() = 'ian');

-- memories / songs / reasons: Ian manages, both read
create policy "ian manages memories" on public.memories for all to authenticated
  using (public.app_role() = 'ian') with check (public.app_role() = 'ian');
create policy "aza reads memories" on public.memories for select to authenticated using (public.app_role() = 'aza');
create policy "ian manages songs" on public.songs for all to authenticated
  using (public.app_role() = 'ian') with check (public.app_role() = 'ian');
create policy "aza reads songs" on public.songs for select to authenticated using (public.app_role() = 'aza');
create policy "ian manages reasons" on public.reasons for all to authenticated
  using (public.app_role() = 'ian') with check (public.app_role() = 'ian');
create policy "aza reads reasons" on public.reasons for select to authenticated using (public.app_role() = 'aza');

-- surprises: Aza sees only active ones
create policy "ian manages surprises" on public.surprises for all to authenticated
  using (public.app_role() = 'ian') with check (public.app_role() = 'ian');
create policy "aza reads active surprises" on public.surprises for select to authenticated
  using (is_active = true and public.app_role() = 'aza');

-- time_capsules: table is Ian-only. Aza goes through get_time_capsule(), which checks the SERVER clock.
create policy "ian manages capsules" on public.time_capsules for all to authenticated
  using (public.app_role() = 'ian') with check (public.app_role() = 'ian');

create or replace function public.server_now() returns timestamptz
language sql stable as $$ select now() $$;
grant execute on function public.server_now() to authenticated;

create or replace function public.get_time_capsule()
returns table (id uuid, title text, opens_at timestamptz, is_open boolean, body text, server_now timestamptz)
language sql stable security definer set search_path = public as $$
  select t.id, t.title, t.opens_at, (now() >= t.opens_at) as is_open,
         case when now() >= t.opens_at then t.body else null end as body,
         now() as server_now
  from public.time_capsules t
  where public.app_role() in ('aza','ian')
  order by t.opens_at desc limit 1
$$;
revoke all on function public.get_time_capsule() from public, anon;
grant execute on function public.get_time_capsule() to authenticated;

-- Realtime for Ian's new-letter notification
alter publication supabase_realtime add table public.incoming_letters;
