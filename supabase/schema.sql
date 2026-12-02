-- Run this file once in Supabase SQL Editor. New accounts always start as users.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create or replace function public.create_profile_for_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id,email,display_name,role)
  values (new.id,new.email,new.raw_user_meta_data->>'display_name','user')
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users
for each row execute procedure public.create_profile_for_user();
insert into public.profiles(id,email,display_name,role)
select id,email,raw_user_meta_data->>'display_name','user' from auth.users
on conflict (id) do nothing;

create table if not exists public.book_categories (
  id text primary key default gen_random_uuid()::text,
  name text not null unique,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.books (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  title text not null,
  description text not null default '',
  price numeric(10,2),
  status text not null default 'coming_soon' check (status in ('available','coming_soon')),
  cover_image_url text,
  category_id text references public.book_categories(id) on delete set null,
  featured boolean not null default false,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
alter table public.profiles enable row level security;
alter table public.book_categories enable row level security;
alter table public.books enable row level security;
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists "public read categories" on public.book_categories;
create policy "public read categories" on public.book_categories for select using (true);
drop policy if exists "admin manage categories" on public.book_categories;
create policy "admin manage categories" on public.book_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read published books" on public.books;
create policy "public read published books" on public.books for select using (published = true);
drop policy if exists "admin manage books" on public.books;
create policy "admin manage books" on public.books for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- RLS policies do not grant SQL table privileges; both are required.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.profiles to authenticated, service_role;
grant select on public.book_categories to anon, authenticated, service_role;
grant insert, update, delete on public.book_categories to authenticated;
grant all privileges on public.book_categories to service_role;
grant select on public.books to anon, authenticated, service_role;
grant insert, update, delete on public.books to authenticated;
grant all privileges on public.books to service_role;

insert into public.book_categories(name,slug,description,sort_order) values
 ('Featured Book','featured-book','Featured stories',0),
 ('Coming Soon','coming-soon','Upcoming releases',1),
 ('Future Releases','future-releases','Stories on the way',2)
on conflict (slug) do nothing;
insert into public.books(id,slug,title,description,price,status,featured,published,sort_order)
values
 ('the-miles-between-us','where-the-miles-melt-away','Where the Miles Melt Away','A story of love, distance, friendship, memories and the journeys that change us.',299,'available',true,true,0),
 ('upcoming-book','upcoming-book','Upcoming Book','Another story is taking shape, waiting to find its way into the world.',null,'coming_soon',false,true,1),
 ('more-stories','more-stories','More Stories','New pages, new places and new stories to discover in the future.',null,'coming_soon',false,true,2)
on conflict (id) do nothing;
update public.books set category_id = (select id from public.book_categories where slug = 'featured-book') where id = 'the-miles-between-us';
update public.books set category_id = (select id from public.book_categories where slug = 'coming-soon') where id = 'upcoming-book';
update public.books set category_id = (select id from public.book_categories where slug = 'future-releases') where id = 'more-stories';
update public.books set cover_image_url = '/images/book-covers/where-the-miles-melt-away-front.png' where id = 'the-miles-between-us';
-- Bootstrap the explicitly requested first administrator account.
update public.profiles set role = 'admin' where email = 'pushparajm2002@gmail.com';
