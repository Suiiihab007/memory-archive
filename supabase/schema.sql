create table public.admins(user_id uuid primary key references auth.users);
alter table public.admins enable row level security;
create function public.is_admin() returns boolean language sql security definer set search_path='' as
$$ select exists(select 1 from public.admins where user_id=auth.uid()) $$;

create table public.memories(
 id uuid primary key default gen_random_uuid(), title text, description text, taken_on date,
 location text, tags text, quote text, mood text, albums text[] default '{}',
 animation text default 'zoom', is_public boolean not null default false,
 path text not null, thumb text not null, original text not null, created_at timestamptz default now());
alter table public.memories enable row level security;
create policy "read" on public.memories for select using (is_public or public.is_admin());
create policy "admin write" on public.memories for all using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets(id,name,public) values('memories','memories',false);
create policy "memory files read" on storage.objects for select using (bucket_id='memories' and (public.is_admin()
 or exists(select 1 from public.memories m where m.is_public and (m.path=storage.objects.name or m.thumb=storage.objects.name))));
create policy "memory files add" on storage.objects for insert with check (bucket_id='memories' and public.is_admin());
create policy "memory files remove" on storage.objects for delete using (bucket_id='memories' and public.is_admin());
