-- Extensions
create extension if not exists "pgcrypto";

-- 1. Profiles (linked to Supabase Auth users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  display_name text not null default '',
  avatar_url text,
  bio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Wishlists
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  slug text not null unique,
  title text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists wishlists_owner_id_idx on public.wishlists (owner_id);
create index if not exists wishlists_created_at_idx on public.wishlists (created_at desc);

-- 3. Wishlist items
create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  wishlist_id uuid not null references public.wishlists (id) on delete cascade,
  name text not null,
  product_url text,
  tags text[] not null default '{}',
  note text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists wishlist_items_wishlist_id_idx on public.wishlist_items (wishlist_id);

-- Keep updated_at current on writes
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists wishlists_set_updated_at on public.wishlists;
create trigger wishlists_set_updated_at
before update on public.wishlists
for each row execute function public.set_updated_at();

drop trigger if exists wishlist_items_set_updated_at on public.wishlist_items;
create trigger wishlist_items_set_updated_at
before update on public.wishlist_items
for each row execute function public.set_updated_at();

-- Auto-create a profile row when a user signs up (including Google OAuth)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
begin
  base_username := coalesce(
    nullif(regexp_replace(lower(split_part(coalesce(new.email, ''), '@', 1)), '[^a-z0-9_]', '', 'g'), ''),
    'user'
  );

  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    base_username || '_' || left(replace(new.id::text, '-', ''), 6),
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      base_username
    ),
    coalesce(
      new.raw_user_meta_data ->> 'avatar_url',
      new.raw_user_meta_data ->> 'picture'
    )
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.wishlists enable row level security;
alter table public.wishlist_items enable row level security;

-- Profiles policies
create policy "Profiles are publicly readable"
on public.profiles for select
using (true);

create policy "Users can insert their own profile"
on public.profiles for insert
with check (auth.uid() = id);

create policy "Users can update their own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

-- Wishlists policies
create policy "Wishlists are publicly readable"
on public.wishlists for select
using (true);

create policy "Authenticated users can create their own wishlists"
on public.wishlists for insert
with check (auth.uid() = owner_id);

create policy "Owners can update their own wishlists"
on public.wishlists for update
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

create policy "Owners can delete their own wishlists"
on public.wishlists for delete
using (auth.uid() = owner_id);

-- Wishlist items policies
create policy "Wishlist items are publicly readable"
on public.wishlist_items for select
using (true);

create policy "Owners can insert items into their wishlists"
on public.wishlist_items for insert
with check (
  exists (
    select 1 from public.wishlists w
    where w.id = wishlist_id and w.owner_id = auth.uid()
  )
);

create policy "Owners can update items in their wishlists"
on public.wishlist_items for update
using (
  exists (
    select 1 from public.wishlists w
    where w.id = wishlist_id and w.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.wishlists w
    where w.id = wishlist_id and w.owner_id = auth.uid()
  )
);

create policy "Owners can delete items from their wishlists"
on public.wishlist_items for delete
using (
  exists (
    select 1 from public.wishlists w
    where w.id = wishlist_id and w.owner_id = auth.uid()
  )
);