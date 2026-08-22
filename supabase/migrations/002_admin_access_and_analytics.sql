-- SAFE UPGRADE ONLY
-- Run this file after 001_initial_schema.sql has already been run.
-- This file does not CREATE TABLE, DROP TABLE, or recreate any existing relation.
-- It is safe to run more than once.

DO $do$
BEGIN
  IF to_regclass('public.profiles') IS NOT NULL THEN
    EXECUTE $fn$
      CREATE OR REPLACE FUNCTION public.is_admin()
      RETURNS BOOLEAN
      LANGUAGE sql
      STABLE
      SECURITY DEFINER
      SET search_path = public
      AS $body$
        SELECT EXISTS (
          SELECT 1
          FROM public.profiles
          WHERE id = auth.uid() AND role = 'admin'
        );
      $body$;
    $fn$;

    EXECUTE 'REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated';
  END IF;
END
$do$;

DO $do$
BEGIN
  IF to_regclass('public.projects') IS NOT NULL THEN
    EXECUTE $fn$
      CREATE OR REPLACE FUNCTION public.increment_project_view(p_project_id UUID)
      RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $body$
        UPDATE public.projects
        SET view_count = COALESCE(view_count, 0) + 1
        WHERE id = p_project_id AND status = 'published';
      $body$;
    $fn$;
    EXECUTE 'REVOKE ALL ON FUNCTION public.increment_project_view(UUID) FROM PUBLIC';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.increment_project_view(UUID) TO anon, authenticated';
  END IF;

  IF to_regclass('public.services') IS NOT NULL THEN
    EXECUTE $fn$
      CREATE OR REPLACE FUNCTION public.increment_service_view(p_service_id UUID)
      RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $body$
        UPDATE public.services
        SET view_count = COALESCE(view_count, 0) + 1
        WHERE id = p_service_id AND is_published = true;
      $body$;
    $fn$;
    EXECUTE 'REVOKE ALL ON FUNCTION public.increment_service_view(UUID) FROM PUBLIC';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.increment_service_view(UUID) TO anon, authenticated';
  END IF;

  IF to_regclass('public.blog_posts') IS NOT NULL THEN
    EXECUTE $fn$
      CREATE OR REPLACE FUNCTION public.increment_blog_view(p_post_id UUID)
      RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $body$
        UPDATE public.blog_posts
        SET view_count = COALESCE(view_count, 0) + 1
        WHERE id = p_post_id AND status = 'published';
      $body$;
    $fn$;
    EXECUTE 'REVOKE ALL ON FUNCTION public.increment_blog_view(UUID) FROM PUBLIC';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.increment_blog_view(UUID) TO anon, authenticated';
  END IF;
END
$do$;

-- Update only policies that already exist. Missing policies are skipped.
DO $do$
DECLARE
  policy_row RECORD;
  admin_all_policies TEXT[] := ARRAY[
    'Admin full access profiles',
    'Admin write settings',
    'Admin write social_links',
    'Admin write statistics',
    'Admin write categories',
    'Admin write services',
    'Admin write service_features',
    'Admin write service_gallery',
    'Admin write projects',
    'Admin write project_images',
    'Admin write project_technologies',
    'Admin write project_tags',
    'Admin write gallery_albums',
    'Admin write gallery_images',
    'Admin write activities',
    'Admin write activity_images',
    'Admin write skills',
    'Admin write testimonials',
    'Admin write blog_categories',
    'Admin write blog_posts',
    'Admin write blog_tags',
    'Admin write blog_post_tags',
    'Admin write faqs',
    'Admin update messages',
    'Admin write navigation',
    'Admin write footer_links',
    'Admin write media_library',
    'Admin write seo_settings',
    'Admin write technologies',
    'Admin write value_propositions',
    'Admin write pricing_plans'
  ];
  read_policies TEXT[] := ARRAY['Admin read messages', 'Admin read visitor_logs'];
BEGIN
  FOR policy_row IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND policyname = ANY(admin_all_policies)
  LOOP
    EXECUTE format(
      'ALTER POLICY %I ON %I.%I USING (public.is_admin()) WITH CHECK (public.is_admin())',
      policy_row.policyname, policy_row.schemaname, policy_row.tablename
    );
  END LOOP;

  FOR policy_row IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND policyname = ANY(read_policies)
  LOOP
    EXECUTE format(
      'ALTER POLICY %I ON %I.%I USING (public.is_admin())',
      policy_row.policyname, policy_row.schemaname, policy_row.tablename
    );
  END LOOP;
END
$do$;

-- Storage policies live in the storage schema and are also changed only when present.
DO $do$
DECLARE
  policy_row RECORD;
BEGIN
  FOR policy_row IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND policyname IN ('Auth upload media', 'Auth upload avatars')
  LOOP
    EXECUTE format(
      'ALTER POLICY %I ON %I.%I WITH CHECK (bucket_id = %L AND public.is_admin())',
      policy_row.policyname,
      policy_row.schemaname,
      policy_row.tablename,
      CASE policy_row.policyname WHEN 'Auth upload media' THEN 'media' ELSE 'avatars' END
    );
  END LOOP;

  FOR policy_row IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'storage' AND policyname = 'Auth delete media'
  LOOP
    EXECUTE format(
      'ALTER POLICY %I ON %I.%I USING (bucket_id = ''media'' AND public.is_admin())',
      policy_row.policyname, policy_row.schemaname, policy_row.tablename
    );
  END LOOP;
END
$do$;
