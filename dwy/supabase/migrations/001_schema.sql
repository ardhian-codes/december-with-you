-- December, With You. — 001 schema
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username = lower(username) and char_length(username) between 3 and 40),
  display_name text not null check (char_length(display_name) between 1 and 60),
  role text not null check (role in ('ian','aza')),
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_one_per_role on public.profiles(role);

create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 20000),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.incoming_letters (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null check (char_length(subject) between 1 and 120),
  body text not null check (char_length(body) between 1 and 10000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists incoming_letters_created_idx on public.incoming_letters(created_at desc);
create index if not exists incoming_letters_unread_idx on public.incoming_letters(is_read) where is_read = false;

create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  storage_path text,
  caption text not null default '' check (char_length(caption) <= 200),
  description text not null default '' check (char_length(description) <= 2000),
  memory_date date,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists memories_sort_idx on public.memories(sort_order, created_at);

create table if not exists public.songs (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  artist text not null default '' check (char_length(artist) <= 120),
  cover_url text,
  cover_path text,
  audio_url text not null,
  audio_path text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists songs_sort_idx on public.songs(sort_order);

create table if not exists public.reasons (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  detail text not null check (char_length(detail) between 1 and 3000),
  sort_order int not null default 0
);
create index if not exists reasons_sort_idx on public.reasons(sort_order);

create table if not exists public.surprises (
  id uuid primary key default gen_random_uuid(),
  body text not null check (char_length(body) between 1 and 1000),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.time_capsules (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 20000),
  opens_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists time_capsules_opens_idx on public.time_capsules(opens_at desc);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists letters_touch on public.letters;
create trigger letters_touch before update on public.letters
for each row execute function public.touch_updated_at();
