-- ================================================================
-- BESITS — Supabase Database Setup
-- Paste this entire file into Supabase → SQL Editor → Run
-- ================================================================

-- 1. Contact form submissions
create table if not exists contact_submissions (
  id          uuid        default gen_random_uuid() primary key,
  name        text        not null,
  phone       text,
  email       text        not null,
  subject     text,
  message     text        not null,
  status      text        default 'new' check (status in ('new', 'read', 'replied')),
  created_at  timestamptz default now()
);

-- 2. Training registrations
create table if not exists training_registrations (
  id             uuid        default gen_random_uuid() primary key,
  name           text        not null,
  phone          text        not null,
  email          text        not null,
  program        text        not null,
  preferred_date date,
  message        text,
  status         text        default 'pending' check (status in ('pending', 'confirmed', 'completed')),
  created_at     timestamptz default now()
);

-- 3. Newsletter signups
create table if not exists newsletter_signups (
  id          uuid        default gen_random_uuid() primary key,
  email       text        unique not null,
  status      text        default 'subscribed' check (status in ('subscribed', 'unsubscribed')),
  created_at  timestamptz default now()
);

-- 4. Site content (CMS data from admin panel)
create table if not exists site_content (
  id         int         primary key default 1,
  content    jsonb       not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

-- ── Row Level Security ──────────────────────────────────────────
alter table contact_submissions    enable row level security;
alter table training_registrations enable row level security;
alter table newsletter_signups     enable row level security;
alter table site_content           enable row level security;

-- Public: insert into form tables (website visitors)
create policy "anon_insert_contact"
  on contact_submissions for insert to anon with check (true);

create policy "anon_insert_training"
  on training_registrations for insert to anon with check (true);

create policy "anon_upsert_newsletter"
  on newsletter_signups for insert to anon with check (true);

create policy "anon_update_newsletter"
  on newsletter_signups for update to anon using (true);

-- Public: read site_content (CMS data loaded by website)
create policy "anon_read_site_content"
  on site_content for select to anon using (true);

-- Admin (anon key): write site_content, read/update/delete submissions
-- Note: protected by the admin password in the browser (localStorage)
create policy "anon_write_site_content"
  on site_content for all to anon using (true) with check (true);

create policy "anon_read_contact"
  on contact_submissions for select to anon using (true);
create policy "anon_update_contact"
  on contact_submissions for update to anon using (true);
create policy "anon_delete_contact"
  on contact_submissions for delete to anon using (true);

create policy "anon_read_training"
  on training_registrations for select to anon using (true);
create policy "anon_update_training"
  on training_registrations for update to anon using (true);
create policy "anon_delete_training"
  on training_registrations for delete to anon using (true);

create policy "anon_read_newsletter"
  on newsletter_signups for select to anon using (true);
create policy "anon_delete_newsletter"
  on newsletter_signups for delete to anon using (true);

-- ================================================================
-- PART 2 — Media, Products, Blog, Gallery
-- Run this section after the initial setup above.
-- ================================================================

-- 5. Products table (replaces hardcoded shop products)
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
create policy "anon_read_products"   on products for select to anon using (is_published = true);
create policy "anon_manage_products" on products for all    to anon using (true) with check (true);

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
create policy "anon_read_blog"   on blog_posts for select to anon using (is_published = true);
create policy "anon_manage_blog" on blog_posts for all    to anon using (true) with check (true);

-- 7. Gallery items table
create table if not exists gallery_items (
  id         uuid        default gen_random_uuid() primary key,
  type       text        not null default 'image',  -- 'image' or 'video'
  url        text        default '',                -- image public URL
  gumlet_id  text        default '',               -- Gumlet video ID
  alt        text        default '',
  category   text        default 'general',
  sort_order int         default 0,
  created_at timestamptz default now()
);

alter table gallery_items enable row level security;
create policy "anon_read_gallery"   on gallery_items for select to anon using (true);
create policy "anon_manage_gallery" on gallery_items for all    to anon using (true) with check (true);

-- ================================================================
-- PART 3 — Supabase Storage
-- Go to your Supabase dashboard → Storage → Create a new bucket
-- named exactly:  media
-- Set it to PUBLIC (toggle "Public bucket" ON)
-- Then run the storage policies below.
-- ================================================================

-- Allow anyone to read files in the media bucket
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

create policy "media_public_read"
  on storage.objects for select to anon
  using (bucket_id = 'media');

create policy "media_anon_upload"
  on storage.objects for insert to anon
  with check (bucket_id = 'media');

create policy "media_anon_delete"
  on storage.objects for delete to anon
  using (bucket_id = 'media');
