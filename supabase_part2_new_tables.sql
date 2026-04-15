-- ================================================================
-- BESITS — Part 2: New Tables (Products, Blog, Gallery)
-- Paste this file ONLY into Supabase → SQL Editor → Run
-- Do NOT run the original supabase_setup.sql again
-- ================================================================

-- 5. Products table
create table if not exists products (
  id           text        primary key,
  name         text        not null,
  cat          text        not null,
  cat_label    text        not null,
  price        text        not null,
  sku          text        default '',
  badge        text        default null,
  description  text        default '',
  features     jsonb       default '[]'::jsonb,
  images       jsonb       default '[]'::jsonb,
  gumlet_ids   jsonb       default '[]'::jsonb,
  sort_order   int         default 0,
  is_published boolean     default true,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

alter table products enable row level security;

drop policy if exists "anon_read_products"   on products;
drop policy if exists "anon_manage_products" on products;

create policy "anon_read_products"
  on products for select to anon using (is_published = true);
create policy "anon_manage_products"
  on products for all to anon using (true) with check (true);


-- 6. Blog posts table
create table if not exists blog_posts (
  id           uuid        default gen_random_uuid() primary key,
  title        text        not null,
  slug         text        unique not null,
  excerpt      text        default '',
  body_html    text        default '',
  cover_url    text        default '',
  category     text        default 'general',
  author       text        default 'BESITS Team',
  published_at date        default current_date,
  is_featured  boolean     default false,
  is_published boolean     default true,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

alter table blog_posts enable row level security;

drop policy if exists "anon_read_blog"   on blog_posts;
drop policy if exists "anon_manage_blog" on blog_posts;

create policy "anon_read_blog"
  on blog_posts for select to anon using (is_published = true);
create policy "anon_manage_blog"
  on blog_posts for all to anon using (true) with check (true);


-- 7. Gallery items table
create table if not exists gallery_items (
  id         uuid        default gen_random_uuid() primary key,
  type       text        not null default 'image',
  url        text        default '',
  gumlet_id  text        default '',
  alt        text        default '',
  category   text        default 'general',
  sort_order int         default 0,
  created_at timestamptz default now()
);

alter table gallery_items enable row level security;

drop policy if exists "anon_read_gallery"   on gallery_items;
drop policy if exists "anon_manage_gallery" on gallery_items;

create policy "anon_read_gallery"
  on gallery_items for select to anon using (true);
create policy "anon_manage_gallery"
  on gallery_items for all to anon using (true) with check (true);


-- ================================================================
-- Part 3: Storage bucket for uploaded images
-- ================================================================

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media_public_read"  on storage.objects;
drop policy if exists "media_anon_upload"  on storage.objects;
drop policy if exists "media_anon_delete"  on storage.objects;

create policy "media_public_read"
  on storage.objects for select to anon
  using (bucket_id = 'media');

create policy "media_anon_upload"
  on storage.objects for insert to anon
  with check (bucket_id = 'media');

create policy "media_anon_delete"
  on storage.objects for delete to anon
  using (bucket_id = 'media');
