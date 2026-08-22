-- Restrict CMS and storage mutations to explicitly-admin users.
-- Run this after 001_initial_schema.sql on existing Supabase projects.

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.increment_project_view(p_project_id UUID)
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.projects SET view_count = COALESCE(view_count, 0) + 1
  WHERE id = p_project_id AND status = 'published';
$$;

CREATE OR REPLACE FUNCTION public.increment_service_view(p_service_id UUID)
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.services SET view_count = COALESCE(view_count, 0) + 1
  WHERE id = p_service_id AND is_published = true;
$$;

CREATE OR REPLACE FUNCTION public.increment_blog_view(p_post_id UUID)
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.blog_posts SET view_count = COALESCE(view_count, 0) + 1
  WHERE id = p_post_id AND status = 'published';
$$;

REVOKE ALL ON FUNCTION public.increment_project_view(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.increment_service_view(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.increment_blog_view(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_project_view(UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_service_view(UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_blog_view(UUID) TO anon, authenticated;

ALTER POLICY "Admin full access profiles" ON profiles USING (public.is_admin());
ALTER POLICY "Admin write settings" ON settings USING (public.is_admin());
ALTER POLICY "Admin write social_links" ON social_links USING (public.is_admin());
ALTER POLICY "Admin write statistics" ON statistics USING (public.is_admin());
ALTER POLICY "Admin write categories" ON categories USING (public.is_admin());
ALTER POLICY "Admin write services" ON services USING (public.is_admin());
ALTER POLICY "Admin write service_features" ON service_features USING (public.is_admin());
ALTER POLICY "Admin write service_gallery" ON service_gallery USING (public.is_admin());
ALTER POLICY "Admin write projects" ON projects USING (public.is_admin());
ALTER POLICY "Admin write project_images" ON project_images USING (public.is_admin());
ALTER POLICY "Admin write project_technologies" ON project_technologies USING (public.is_admin());
ALTER POLICY "Admin write project_tags" ON project_tags USING (public.is_admin());
ALTER POLICY "Admin write gallery_albums" ON gallery_albums USING (public.is_admin());
ALTER POLICY "Admin write gallery_images" ON gallery_images USING (public.is_admin());
ALTER POLICY "Admin write activities" ON activities USING (public.is_admin());
ALTER POLICY "Admin write activity_images" ON activity_images USING (public.is_admin());
ALTER POLICY "Admin write skills" ON skills USING (public.is_admin());
ALTER POLICY "Admin write testimonials" ON testimonials USING (public.is_admin());
ALTER POLICY "Admin write blog_categories" ON blog_categories USING (public.is_admin());
ALTER POLICY "Admin write blog_posts" ON blog_posts USING (public.is_admin());
ALTER POLICY "Admin write blog_tags" ON blog_tags USING (public.is_admin());
ALTER POLICY "Admin write blog_post_tags" ON blog_post_tags USING (public.is_admin());
ALTER POLICY "Admin write faqs" ON faqs USING (public.is_admin());
ALTER POLICY "Admin update messages" ON messages USING (public.is_admin());
ALTER POLICY "Admin write navigation" ON navigation USING (public.is_admin());
ALTER POLICY "Admin write footer_links" ON footer_links USING (public.is_admin());
ALTER POLICY "Admin write media_library" ON media_library USING (public.is_admin());
ALTER POLICY "Admin write seo_settings" ON seo_settings USING (public.is_admin());
ALTER POLICY "Admin write technologies" ON technologies USING (public.is_admin());
ALTER POLICY "Admin write value_propositions" ON value_propositions USING (public.is_admin());
ALTER POLICY "Admin write pricing_plans" ON pricing_plans USING (public.is_admin());
ALTER POLICY "Admin read messages" ON messages USING (public.is_admin());
ALTER POLICY "Admin read visitor_logs" ON visitor_logs USING (public.is_admin());

ALTER POLICY "Auth upload media" ON storage.objects WITH CHECK (bucket_id = 'media' AND public.is_admin());
ALTER POLICY "Auth delete media" ON storage.objects USING (bucket_id = 'media' AND public.is_admin());
ALTER POLICY "Auth upload avatars" ON storage.objects WITH CHECK (bucket_id = 'avatars' AND public.is_admin());
