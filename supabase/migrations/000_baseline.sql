-- Baseline: database as it was before multi-user support (schema only, no data).
-- Only for building a NEW database. Do not run on the existing one.
set check_function_bodies = off;

create extension if not exists pg_stat_statements;
create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

CREATE OR REPLACE FUNCTION public.update_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.is_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
        SELECT EXISTS (
          SELECT 1
          FROM public.profiles
          WHERE id = auth.uid() AND role = 'admin'
        );
      $function$
;
CREATE OR REPLACE FUNCTION public.increment_project_view(p_project_id uuid)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
        UPDATE public.projects
        SET view_count = COALESCE(view_count, 0) + 1
        WHERE id = p_project_id AND status = 'published';
      $function$
;
CREATE OR REPLACE FUNCTION public.increment_service_view(p_service_id uuid)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
        UPDATE public.services
        SET view_count = COALESCE(view_count, 0) + 1
        WHERE id = p_service_id AND is_published = true;
      $function$
;
CREATE OR REPLACE FUNCTION public.increment_blog_view(p_post_id uuid)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
        UPDATE public.blog_posts
        SET view_count = COALESCE(view_count, 0) + 1
        WHERE id = p_post_id AND status = 'published';
      $function$
;

create table public.activities (
  id uuid default uuid_generate_v4() not null,
  title text not null,
  description text,
  category_id uuid,
  activity_date timestamp with time zone default now(),
  location text,
  video_url text,
  visibility text default 'public'::text,
  is_featured boolean default false,
  tags text[],
  view_count integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
create table public.activity_images (
  id uuid default uuid_generate_v4() not null,
  activity_id uuid not null,
  image_url text not null,
  caption text,
  sort_order integer default 0
);
create table public.blog_categories (
  id uuid default uuid_generate_v4() not null,
  name text not null,
  slug text not null,
  description text,
  color text default '#2563eb'::text,
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamp with time zone default now()
);
create table public.blog_post_tags (
  post_id uuid not null,
  tag_id uuid not null
);
create table public.blog_posts (
  id uuid default uuid_generate_v4() not null,
  title text not null,
  slug text not null,
  excerpt text,
  content text,
  cover_image text,
  category_id uuid,
  author_id uuid,
  status text default 'draft'::text,
  is_featured boolean default false,
  reading_time integer default 5,
  view_count integer default 0,
  seo_title text,
  seo_description text,
  published_at timestamp with time zone,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
create table public.blog_tags (
  id uuid default uuid_generate_v4() not null,
  name text not null,
  slug text not null
);
create table public.categories (
  id uuid default uuid_generate_v4() not null,
  name text not null,
  slug text not null,
  description text,
  icon text,
  color text default '#2563eb'::text,
  type text default 'project'::text,
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
create table public.faqs (
  id uuid default uuid_generate_v4() not null,
  question text not null,
  answer text not null,
  category text default 'General'::text,
  sort_order integer default 0,
  is_active boolean default true,
  created_at timestamp with time zone default now()
);
create table public.footer_links (
  id uuid default uuid_generate_v4() not null,
  section text not null,
  label text not null,
  href text not null,
  sort_order integer default 0,
  is_active boolean default true,
  created_at timestamp with time zone default now()
);
create table public.gallery_albums (
  id uuid default uuid_generate_v4() not null,
  name text not null,
  slug text not null,
  description text,
  cover_image text,
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
create table public.gallery_images (
  id uuid default uuid_generate_v4() not null,
  album_id uuid,
  title text,
  description text,
  image_url text not null,
  thumbnail_url text,
  category_id uuid,
  tags text[],
  width integer,
  height integer,
  file_size integer,
  is_featured boolean default false,
  is_active boolean default true,
  sort_order integer default 0,
  view_count integer default 0,
  created_at timestamp with time zone default now()
);
create table public.media_library (
  id uuid default uuid_generate_v4() not null,
  name text not null,
  original_name text,
  file_url text not null,
  file_type text not null,
  file_size integer,
  mime_type text,
  width integer,
  height integer,
  folder text default 'uploads'::text,
  alt_text text,
  tags text[],
  is_used boolean default false,
  uploaded_by uuid,
  created_at timestamp with time zone default now()
);
create table public.messages (
  id uuid default uuid_generate_v4() not null,
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  service_interest text,
  status text default 'unread'::text,
  ip_address text,
  user_agent text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
create table public.navigation (
  id uuid default uuid_generate_v4() not null,
  label text not null,
  href text not null,
  parent_id uuid,
  sort_order integer default 0,
  is_active boolean default true,
  open_in_new_tab boolean default false,
  created_at timestamp with time zone default now()
);
create table public.pricing_plans (
  id uuid default uuid_generate_v4() not null,
  name text not null,
  description text,
  price numeric(10,2) not null,
  currency text default 'USD'::text,
  billing_period text default 'one-time'::text,
  features jsonb,
  is_featured boolean default false,
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamp with time zone default now()
);
create table public.profiles (
  id uuid not null,
  email text not null,
  full_name text,
  avatar_url text,
  role text default 'admin'::text,
  bio text,
  phone text,
  website text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
create table public.project_images (
  id uuid default uuid_generate_v4() not null,
  project_id uuid not null,
  image_url text not null,
  caption text,
  is_cover boolean default false,
  sort_order integer default 0,
  created_at timestamp with time zone default now()
);
create table public.project_tags (
  id uuid default uuid_generate_v4() not null,
  project_id uuid not null,
  tag text not null
);
create table public.project_technologies (
  id uuid default uuid_generate_v4() not null,
  project_id uuid not null,
  technology_id uuid,
  technology_name text,
  created_at timestamp with time zone default now()
);
create table public.projects (
  id uuid default uuid_generate_v4() not null,
  title text not null,
  slug text not null,
  description text,
  short_description text,
  client text,
  category_id uuid,
  location text,
  completion_date date,
  price numeric(10,2),
  currency text default 'USD'::text,
  status text default 'published'::text,
  is_featured boolean default false,
  github_url text,
  live_url text,
  video_url text,
  thumbnail text,
  view_count integer default 0,
  download_count integer default 0,
  seo_title text,
  seo_description text,
  sort_order integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
create table public.seo_settings (
  id uuid default uuid_generate_v4() not null,
  page text not null,
  title text,
  description text,
  keywords text,
  og_image text,
  og_title text,
  og_description text,
  twitter_card text default 'summary_large_image'::text,
  canonical_url text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
create table public.service_features (
  id uuid default uuid_generate_v4() not null,
  service_id uuid not null,
  feature text not null,
  sort_order integer default 0
);
create table public.service_gallery (
  id uuid default uuid_generate_v4() not null,
  service_id uuid not null,
  image_url text not null,
  caption text,
  sort_order integer default 0
);
create table public.services (
  id uuid default uuid_generate_v4() not null,
  title text not null,
  slug text not null,
  description text,
  short_description text,
  category_id uuid,
  price numeric(10,2),
  currency text default 'USD'::text,
  duration text,
  cover_image text,
  icon text default 'star'::text,
  icon_color text default '#2563eb'::text,
  seo_title text,
  seo_description text,
  is_featured boolean default false,
  is_published boolean default true,
  sort_order integer default 0,
  view_count integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
create table public.settings (
  id uuid default uuid_generate_v4() not null,
  key text not null,
  value jsonb,
  category text default 'general'::text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
create table public.skills (
  id uuid default uuid_generate_v4() not null,
  name text not null,
  category text default 'Technical'::text,
  proficiency integer default 80,
  icon text,
  color text default '#2563eb'::text,
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamp with time zone default now()
);
create table public.social_links (
  id uuid default uuid_generate_v4() not null,
  platform text not null,
  url text not null,
  icon text,
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamp with time zone default now()
);
create table public.statistics (
  id uuid default uuid_generate_v4() not null,
  label text not null,
  value text not null,
  icon text,
  color text default '#2563eb'::text,
  sort_order integer default 0,
  is_active boolean default true,
  created_at timestamp with time zone default now()
);
create table public.technologies (
  id uuid default uuid_generate_v4() not null,
  name text not null,
  icon text,
  color text default '#2563eb'::text,
  created_at timestamp with time zone default now()
);
create table public.testimonials (
  id uuid default uuid_generate_v4() not null,
  client_name text not null,
  client_title text,
  client_company text,
  client_avatar text,
  content text not null,
  rating integer default 5,
  service_type text,
  project_id uuid,
  is_featured boolean default true,
  is_published boolean default true,
  sort_order integer default 0,
  created_at timestamp with time zone default now()
);
create table public.value_propositions (
  id uuid default uuid_generate_v4() not null,
  title text not null,
  description text,
  icon text default 'star'::text,
  icon_color text default '#2563eb'::text,
  icon_bg text default '#eff6ff'::text,
  sort_order integer default 0,
  is_active boolean default true,
  created_at timestamp with time zone default now()
);
create table public.visitor_logs (
  id uuid default uuid_generate_v4() not null,
  page_path text,
  referrer text,
  user_agent text,
  ip_address text,
  country text,
  city text,
  device_type text,
  browser text,
  os text,
  session_id text,
  duration integer,
  created_at timestamp with time zone default now()
);

alter table public.activities add constraint activities_pkey PRIMARY KEY (id);
alter table public.activities add constraint activities_visibility_check CHECK ((visibility = ANY (ARRAY['public'::text, 'private'::text])));
alter table public.activity_images add constraint activity_images_pkey PRIMARY KEY (id);
alter table public.blog_categories add constraint blog_categories_pkey PRIMARY KEY (id);
alter table public.blog_categories add constraint blog_categories_slug_key UNIQUE (slug);
alter table public.blog_post_tags add constraint blog_post_tags_pkey PRIMARY KEY (post_id, tag_id);
alter table public.blog_posts add constraint blog_posts_pkey PRIMARY KEY (id);
alter table public.blog_posts add constraint blog_posts_slug_key UNIQUE (slug);
alter table public.blog_posts add constraint blog_posts_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));
alter table public.blog_tags add constraint blog_tags_pkey PRIMARY KEY (id);
alter table public.blog_tags add constraint blog_tags_slug_key UNIQUE (slug);
alter table public.categories add constraint categories_pkey PRIMARY KEY (id);
alter table public.categories add constraint categories_slug_key UNIQUE (slug);
alter table public.categories add constraint categories_type_check CHECK ((type = ANY (ARRAY['project'::text, 'service'::text, 'gallery'::text, 'activity'::text, 'blog'::text])));
alter table public.faqs add constraint faqs_pkey PRIMARY KEY (id);
alter table public.footer_links add constraint footer_links_pkey PRIMARY KEY (id);
alter table public.gallery_albums add constraint gallery_albums_pkey PRIMARY KEY (id);
alter table public.gallery_albums add constraint gallery_albums_slug_key UNIQUE (slug);
alter table public.gallery_images add constraint gallery_images_pkey PRIMARY KEY (id);
alter table public.media_library add constraint media_library_pkey PRIMARY KEY (id);
alter table public.messages add constraint messages_pkey PRIMARY KEY (id);
alter table public.messages add constraint messages_status_check CHECK ((status = ANY (ARRAY['unread'::text, 'read'::text, 'replied'::text, 'archived'::text])));
alter table public.navigation add constraint navigation_pkey PRIMARY KEY (id);
alter table public.pricing_plans add constraint pricing_plans_pkey PRIMARY KEY (id);
alter table public.profiles add constraint profiles_email_key UNIQUE (email);
alter table public.profiles add constraint profiles_pkey PRIMARY KEY (id);
alter table public.profiles add constraint profiles_role_check CHECK ((role = ANY (ARRAY['admin'::text, 'user'::text])));
alter table public.project_images add constraint project_images_pkey PRIMARY KEY (id);
alter table public.project_tags add constraint project_tags_pkey PRIMARY KEY (id);
alter table public.project_technologies add constraint project_technologies_pkey PRIMARY KEY (id);
alter table public.projects add constraint projects_pkey PRIMARY KEY (id);
alter table public.projects add constraint projects_slug_key UNIQUE (slug);
alter table public.projects add constraint projects_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));
alter table public.seo_settings add constraint seo_settings_page_key UNIQUE (page);
alter table public.seo_settings add constraint seo_settings_pkey PRIMARY KEY (id);
alter table public.service_features add constraint service_features_pkey PRIMARY KEY (id);
alter table public.service_gallery add constraint service_gallery_pkey PRIMARY KEY (id);
alter table public.services add constraint services_pkey PRIMARY KEY (id);
alter table public.services add constraint services_slug_key UNIQUE (slug);
alter table public.settings add constraint settings_key_key UNIQUE (key);
alter table public.settings add constraint settings_pkey PRIMARY KEY (id);
alter table public.skills add constraint skills_pkey PRIMARY KEY (id);
alter table public.skills add constraint skills_proficiency_check CHECK (((proficiency >= 0) AND (proficiency <= 100)));
alter table public.social_links add constraint social_links_pkey PRIMARY KEY (id);
alter table public.statistics add constraint statistics_pkey PRIMARY KEY (id);
alter table public.technologies add constraint technologies_pkey PRIMARY KEY (id);
alter table public.testimonials add constraint testimonials_pkey PRIMARY KEY (id);
alter table public.testimonials add constraint testimonials_rating_check CHECK (((rating >= 1) AND (rating <= 5)));
alter table public.value_propositions add constraint value_propositions_pkey PRIMARY KEY (id);
alter table public.visitor_logs add constraint visitor_logs_pkey PRIMARY KEY (id);
alter table public.activities add constraint activities_category_id_fkey FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;
alter table public.activity_images add constraint activity_images_activity_id_fkey FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE CASCADE;
alter table public.blog_post_tags add constraint blog_post_tags_post_id_fkey FOREIGN KEY (post_id) REFERENCES blog_posts(id) ON DELETE CASCADE;
alter table public.blog_post_tags add constraint blog_post_tags_tag_id_fkey FOREIGN KEY (tag_id) REFERENCES blog_tags(id) ON DELETE CASCADE;
alter table public.blog_posts add constraint blog_posts_author_id_fkey FOREIGN KEY (author_id) REFERENCES profiles(id) ON DELETE SET NULL;
alter table public.blog_posts add constraint blog_posts_category_id_fkey FOREIGN KEY (category_id) REFERENCES blog_categories(id) ON DELETE SET NULL;
alter table public.gallery_images add constraint gallery_images_album_id_fkey FOREIGN KEY (album_id) REFERENCES gallery_albums(id) ON DELETE SET NULL;
alter table public.gallery_images add constraint gallery_images_category_id_fkey FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;
alter table public.media_library add constraint media_library_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES profiles(id) ON DELETE SET NULL;
alter table public.navigation add constraint navigation_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES navigation(id) ON DELETE CASCADE;
alter table public.profiles add constraint profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.project_images add constraint project_images_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE;
alter table public.project_tags add constraint project_tags_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE;
alter table public.project_technologies add constraint project_technologies_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE;
alter table public.project_technologies add constraint project_technologies_technology_id_fkey FOREIGN KEY (technology_id) REFERENCES technologies(id) ON DELETE CASCADE;
alter table public.projects add constraint projects_category_id_fkey FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;
alter table public.service_features add constraint service_features_service_id_fkey FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE;
alter table public.service_gallery add constraint service_gallery_service_id_fkey FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE;
alter table public.services add constraint services_category_id_fkey FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;
alter table public.testimonials add constraint testimonials_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;

CREATE INDEX idx_blog_posts_status ON public.blog_posts USING btree (status);
CREATE INDEX idx_projects_featured ON public.projects USING btree (is_featured);
CREATE INDEX idx_services_slug ON public.services USING btree (slug);
CREATE INDEX idx_blog_posts_slug ON public.blog_posts USING btree (slug);
CREATE INDEX idx_activities_date ON public.activities USING btree (activity_date);
CREATE INDEX idx_projects_slug ON public.projects USING btree (slug);
CREATE INDEX idx_services_published ON public.services USING btree (is_published);
CREATE INDEX idx_projects_category ON public.projects USING btree (category_id);
CREATE INDEX idx_visitor_logs_created ON public.visitor_logs USING btree (created_at);
CREATE INDEX idx_gallery_images_album ON public.gallery_images USING btree (album_id);
CREATE INDEX idx_messages_status ON public.messages USING btree (status);
CREATE INDEX idx_projects_status ON public.projects USING btree (status);
CREATE INDEX idx_gallery_images_category ON public.gallery_images USING btree (category_id);

CREATE TRIGGER update_blog_posts_updated_at BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_messages_updated_at BEFORE UPDATE ON public.messages FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_seo_settings_updated_at BEFORE UPDATE ON public.seo_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_gallery_albums_updated_at BEFORE UPDATE ON public.gallery_albums FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON public.settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON public.services FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_activities_updated_at BEFORE UPDATE ON public.activities FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();

alter table public.profiles enable row level security;
alter table public.social_links enable row level security;
alter table public.statistics enable row level security;
alter table public.categories enable row level security;
alter table public.services enable row level security;
alter table public.service_features enable row level security;
alter table public.service_gallery enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.project_technologies enable row level security;
alter table public.project_tags enable row level security;
alter table public.gallery_albums enable row level security;
alter table public.gallery_images enable row level security;
alter table public.activities enable row level security;
alter table public.activity_images enable row level security;
alter table public.skills enable row level security;
alter table public.testimonials enable row level security;
alter table public.blog_categories enable row level security;
alter table public.blog_posts enable row level security;
alter table public.blog_tags enable row level security;
alter table public.blog_post_tags enable row level security;
alter table public.faqs enable row level security;
alter table public.navigation enable row level security;
alter table public.footer_links enable row level security;
alter table public.media_library enable row level security;
alter table public.visitor_logs enable row level security;
alter table public.technologies enable row level security;
alter table public.value_propositions enable row level security;
alter table public.pricing_plans enable row level security;
alter table public.settings enable row level security;
alter table public.messages enable row level security;
alter table public.seo_settings enable row level security;

create policy "Admin full access profiles" on public.profiles as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Admin write social_links" on public.social_links as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read social_links" on public.social_links as PERMISSIVE for SELECT to public using ((is_active = true));
create policy "Admin write statistics" on public.statistics as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read statistics" on public.statistics as PERMISSIVE for SELECT to public using ((is_active = true));
create policy "Admin write categories" on public.categories as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read categories" on public.categories as PERMISSIVE for SELECT to public using ((is_active = true));
create policy "Admin write services" on public.services as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read services" on public.services as PERMISSIVE for SELECT to public using ((is_published = true));
create policy "Admin write service_features" on public.service_features as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read service_features" on public.service_features as PERMISSIVE for SELECT to public using (true);
create policy "Admin write service_gallery" on public.service_gallery as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read service_gallery" on public.service_gallery as PERMISSIVE for SELECT to public using (true);
create policy "Admin write projects" on public.projects as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read published projects" on public.projects as PERMISSIVE for SELECT to public using ((status = 'published'::text));
create policy "Admin write project_images" on public.project_images as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read project_images" on public.project_images as PERMISSIVE for SELECT to public using (true);
create policy "Admin write project_technologies" on public.project_technologies as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read project_technologies" on public.project_technologies as PERMISSIVE for SELECT to public using (true);
create policy "Admin write project_tags" on public.project_tags as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read project_tags" on public.project_tags as PERMISSIVE for SELECT to public using (true);
create policy "Admin write gallery_albums" on public.gallery_albums as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read gallery_albums" on public.gallery_albums as PERMISSIVE for SELECT to public using ((is_active = true));
create policy "Admin write gallery_images" on public.gallery_images as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read gallery_images" on public.gallery_images as PERMISSIVE for SELECT to public using ((is_active = true));
create policy "Admin write activities" on public.activities as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read activities" on public.activities as PERMISSIVE for SELECT to public using ((visibility = 'public'::text));
create policy "Admin write activity_images" on public.activity_images as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read activity_images" on public.activity_images as PERMISSIVE for SELECT to public using (true);
create policy "Admin write skills" on public.skills as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read skills" on public.skills as PERMISSIVE for SELECT to public using ((is_active = true));
create policy "Admin write testimonials" on public.testimonials as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read testimonials" on public.testimonials as PERMISSIVE for SELECT to public using ((is_published = true));
create policy "Admin write blog_categories" on public.blog_categories as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read blog_categories" on public.blog_categories as PERMISSIVE for SELECT to public using ((is_active = true));
create policy "Admin write blog_posts" on public.blog_posts as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read blog_posts" on public.blog_posts as PERMISSIVE for SELECT to public using ((status = 'published'::text));
create policy "Admin write blog_tags" on public.blog_tags as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read blog_tags" on public.blog_tags as PERMISSIVE for SELECT to public using (true);
create policy "Admin write blog_post_tags" on public.blog_post_tags as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read blog_post_tags" on public.blog_post_tags as PERMISSIVE for SELECT to public using (true);
create policy "Admin write faqs" on public.faqs as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read faqs" on public.faqs as PERMISSIVE for SELECT to public using ((is_active = true));
create policy "Admin write navigation" on public.navigation as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read navigation" on public.navigation as PERMISSIVE for SELECT to public using ((is_active = true));
create policy "Admin write footer_links" on public.footer_links as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read footer_links" on public.footer_links as PERMISSIVE for SELECT to public using ((is_active = true));
create policy "Admin write media_library" on public.media_library as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Admin read visitor_logs" on public.visitor_logs as PERMISSIVE for SELECT to public using (is_admin());
create policy "Anyone can log visits" on public.visitor_logs as PERMISSIVE for INSERT to public with check (true);
create policy "Admin write technologies" on public.technologies as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read technologies" on public.technologies as PERMISSIVE for SELECT to public using (true);
create policy "Admin write value_propositions" on public.value_propositions as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read value_propositions" on public.value_propositions as PERMISSIVE for SELECT to public using ((is_active = true));
create policy "Admin write pricing_plans" on public.pricing_plans as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read pricing_plans" on public.pricing_plans as PERMISSIVE for SELECT to public using ((is_active = true));
create policy "Admin write settings" on public.settings as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read settings" on public.settings as PERMISSIVE for SELECT to public using (true);
create policy "Admin read messages" on public.messages as PERMISSIVE for SELECT to public using (is_admin());
create policy "Admin update messages" on public.messages as PERMISSIVE for UPDATE to public using (is_admin()) with check (is_admin());
create policy "Anyone can insert messages" on public.messages as PERMISSIVE for INSERT to public with check (true);
create policy "Admin write seo_settings" on public.seo_settings as PERMISSIVE for ALL to public using (is_admin()) with check (is_admin());
create policy "Public read seo_settings" on public.seo_settings as PERMISSIVE for SELECT to public using (true);
create policy "Auth delete media" on storage.objects as PERMISSIVE for DELETE to public using (((bucket_id = 'media'::text) AND is_admin()));
create policy "Auth upload avatars" on storage.objects as PERMISSIVE for INSERT to public with check (((bucket_id = 'avatars'::text) AND is_admin()));
create policy "Auth upload media" on storage.objects as PERMISSIVE for INSERT to public with check (((bucket_id = 'media'::text) AND is_admin()));
create policy "Public read avatars" on storage.objects as PERMISSIVE for SELECT to public using ((bucket_id = 'avatars'::text));
create policy "Public read media" on storage.objects as PERMISSIVE for SELECT to public using ((bucket_id = 'media'::text));
