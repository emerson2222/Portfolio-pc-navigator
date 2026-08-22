-- ============================================
-- PC NAVIGATOR - Complete Database Schema
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES
-- ============================================
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'admin' CHECK (role IN ('admin', 'user')),
  bio TEXT,
  phone TEXT,
  website TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SETTINGS (key-value store for everything)
-- ============================================
CREATE TABLE settings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value JSONB,
  category TEXT DEFAULT 'general',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default settings
INSERT INTO settings (key, value, category) VALUES
  ('site_name', '"PC Navigator"', 'general'),
  ('site_tagline', '"Technology Solutions & Creative Services"', 'general'),
  ('site_description', '"Professional technology solutions for businesses and individuals"', 'general'),
  ('hero_greeting', '"Hello, I am"', 'hero'),
  ('hero_name', '"Emerson Ndizeye"', 'hero'),
  ('hero_title', '"Technology Solutions & Creative Services 🚀"', 'hero'),
  ('hero_description', '"I help businesses and individuals with website development, design, branding, CCTV installation, networking and much more."', 'hero'),
  ('hero_cta_primary', '"View My Work"', 'hero'),
  ('hero_cta_secondary', '"Explore Services"', 'hero'),
  ('hero_image', 'null', 'hero'),
  ('contact_email', '"contact@pcnavigator.com"', 'contact'),
  ('contact_phone', '"+250 788 000 000"', 'contact'),
  ('contact_whatsapp', '"+250 788 000 000"', 'contact'),
  ('contact_address', '"Kigali, Rwanda"', 'contact'),
  ('contact_hours', '"Mon-Fri: 8AM-6PM, Sat: 9AM-3PM"', 'contact'),
  ('google_maps_embed', 'null', 'contact'),
  ('google_analytics_id', 'null', 'analytics'),
  ('facebook_pixel_id', 'null', 'analytics'),
  ('footer_about', '"Building digital solutions that transform businesses and create lasting impact."', 'footer'),
  ('copyright_text', '"© 2024 PC Navigator. All rights reserved."', 'footer'),
  ('logo_url', 'null', 'branding'),
  ('favicon_url', 'null', 'branding'),
  ('primary_color', '"#2563eb"', 'branding'),
  ('secondary_color', '"#7c3aed"', 'branding');

-- ============================================
-- SOCIAL LINKS
-- ============================================
CREATE TABLE social_links (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  platform TEXT NOT NULL,
  url TEXT NOT NULL,
  icon TEXT,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO social_links (platform, url, icon, sort_order) VALUES
  ('Facebook', 'https://facebook.com', 'facebook', 1),
  ('LinkedIn', 'https://linkedin.com', 'linkedin', 2),
  ('Twitter', 'https://twitter.com', 'twitter', 3),
  ('Instagram', 'https://instagram.com', 'instagram', 4),
  ('WhatsApp', 'https://wa.me/250788000000', 'whatsapp', 5);

-- ============================================
-- STATISTICS
-- ============================================
CREATE TABLE statistics (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  label TEXT NOT NULL,
  value TEXT NOT NULL,
  icon TEXT,
  color TEXT DEFAULT '#2563eb',
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO statistics (label, value, icon, sort_order) VALUES
  ('Years Experience', '5+', 'calendar', 1),
  ('Projects Completed', '60+', 'folder', 2),
  ('Happy Clients', '20+', 'users', 3),
  ('Client Satisfaction', '99%', 'heart', 4);

-- ============================================
-- CATEGORIES
-- ============================================
CREATE TABLE categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon TEXT,
  color TEXT DEFAULT '#2563eb',
  type TEXT DEFAULT 'project' CHECK (type IN ('project', 'service', 'gallery', 'activity', 'blog')),
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO categories (name, slug, type, icon, sort_order) VALUES
  ('Websites', 'websites', 'project', 'globe', 1),
  ('Logos', 'logos', 'project', 'pen-tool', 2),
  ('CCTV', 'cctv', 'project', 'camera', 3),
  ('Graphics', 'graphics', 'project', 'image', 4),
  ('Apps', 'apps', 'project', 'smartphone', 5),
  ('Networking', 'networking', 'project', 'network', 6),
  ('Other', 'other', 'project', 'more-horizontal', 7),
  ('Web Development', 'web-development', 'service', 'globe', 1),
  ('Design', 'design', 'service', 'pen-tool', 2),
  ('CCTV Installation', 'cctv-installation', 'service', 'camera', 3),
  ('Technology', 'technology', 'activity', 'cpu', 1),
  ('Design Work', 'design-work', 'activity', 'pen-tool', 2),
  ('General', 'general', 'blog', 'book-open', 1);

-- ============================================
-- TECHNOLOGIES
-- ============================================
CREATE TABLE technologies (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT DEFAULT '#2563eb',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SERVICES
-- ============================================
CREATE TABLE services (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  short_description TEXT,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  price DECIMAL(10,2),
  currency TEXT DEFAULT 'USD',
  duration TEXT,
  cover_image TEXT,
  icon TEXT DEFAULT 'star',
  icon_color TEXT DEFAULT '#2563eb',
  seo_title TEXT,
  seo_description TEXT,
  is_featured BOOLEAN DEFAULT false,
  is_published BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE service_features (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  service_id UUID REFERENCES services(id) ON DELETE CASCADE NOT NULL,
  feature TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE service_gallery (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  service_id UUID REFERENCES services(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT,
  sort_order INTEGER DEFAULT 0
);

INSERT INTO services (title, slug, short_description, icon, icon_color, price, currency, is_featured, is_published, sort_order) VALUES
  ('Website Development', 'website-development', 'Modern, responsive and SEO-friendly websites.', 'globe', '#2563eb', 200, 'USD', true, true, 1),
  ('Logo Design', 'logo-design', 'Creative logos that represent your brand.', 'pen-tool', '#7c3aed', 50, 'USD', true, true, 2),
  ('Mobile App Development', 'mobile-app-development', 'Android & iOS apps that solve real problems.', 'smartphone', '#059669', 300, 'USD', true, true, 3),
  ('CCTV Installation', 'cctv-installation', 'Professional security camera installation for homes & businesses.', 'camera', '#d97706', 150, 'USD', true, true, 4),
  ('Computer Services', 'computer-services', 'Repair, maintenance, software installation & more.', 'monitor', '#dc2626', 30, 'USD', true, true, 5),
  ('Networking', 'networking', 'Network setup, Wi-Fi solutions & maintenance.', 'network', '#0891b2', 100, 'USD', true, true, 6);

-- ============================================
-- PROJECTS (Portfolio)
-- ============================================
CREATE TABLE projects (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  short_description TEXT,
  client TEXT,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  location TEXT,
  completion_date DATE,
  price DECIMAL(10,2),
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  is_featured BOOLEAN DEFAULT false,
  github_url TEXT,
  live_url TEXT,
  video_url TEXT,
  thumbnail TEXT,
  view_count INTEGER DEFAULT 0,
  download_count INTEGER DEFAULT 0,
  seo_title TEXT,
  seo_description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE project_images (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT,
  is_cover BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE project_technologies (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  technology_id UUID REFERENCES technologies(id) ON DELETE CASCADE,
  technology_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE project_tags (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  tag TEXT NOT NULL
);

INSERT INTO projects (title, slug, short_description, client, completion_date, status, is_featured, sort_order) VALUES
  ('School Management System', 'school-management-system', 'Website Development', 'Bright School', '2024-05-18', 'published', true, 1),
  ('Shop Corner Rwanda', 'shop-corner-rwanda', 'E-commerce Website', 'Corner Rwanda', '2024-05-10', 'published', true, 2),
  ('Green Hills Hotel CCTV', 'green-hills-hotel-cctv', 'CCTV Installation', 'Green Hills Hotel', '2024-05-05', 'published', true, 3),
  ('Brand Identity Design', 'brand-identity-design', 'Logo & Branding', 'Fresh Mart', '2024-05-04', 'published', true, 4),
  ('Office Network Setup', 'office-network-setup', 'Networking', 'ABC Office', '2024-04-20', 'published', true, 5);

-- ============================================
-- GALLERY
-- ============================================
CREATE TABLE gallery_albums (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  cover_image TEXT,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE gallery_images (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  album_id UUID REFERENCES gallery_albums(id) ON DELETE SET NULL,
  title TEXT,
  description TEXT,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  tags TEXT[],
  width INTEGER,
  height INTEGER,
  file_size INTEGER,
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO gallery_albums (name, slug, description, sort_order) VALUES
  ('Website Projects', 'website-projects', 'Web development portfolio', 1),
  ('CCTV Installations', 'cctv-installations', 'Security camera installations', 2),
  ('Logo Designs', 'logo-designs', 'Brand identity work', 3),
  ('Network Setups', 'network-setups', 'Networking installations', 4);

-- ============================================
-- ACTIVITIES (Timeline/Feed)
-- ============================================
CREATE TABLE activities (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  activity_date TIMESTAMPTZ DEFAULT NOW(),
  location TEXT,
  video_url TEXT,
  visibility TEXT DEFAULT 'public' CHECK (visibility IN ('public', 'private')),
  is_featured BOOLEAN DEFAULT false,
  tags TEXT[],
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE activity_images (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  activity_id UUID REFERENCES activities(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT,
  sort_order INTEGER DEFAULT 0
);

INSERT INTO activities (title, description, activity_date) VALUES
  ('Installed 8 CCTV Cameras at ABC Office', 'Successfully completed a full CCTV installation with 8 cameras covering all entry points and corridors.', NOW() - INTERVAL '0 days'),
  ('Designed a Logo for Fresh Mart', 'Created a modern and professional logo design for Fresh Mart supermarket chain.', NOW() - INTERVAL '1 day'),
  ('Completed Website for Bright School', 'Launched a complete school management website with student portal, grades, and announcements.', NOW() - INTERVAL '2 days'),
  ('Network Setup at ABC Office', 'Installed structured cabling and configured wireless access points for office of 50 staff.', NOW() - INTERVAL '3 days');

-- ============================================
-- SKILLS
-- ============================================
CREATE TABLE skills (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT DEFAULT 'Technical',
  proficiency INTEGER DEFAULT 80 CHECK (proficiency BETWEEN 0 AND 100),
  icon TEXT,
  color TEXT DEFAULT '#2563eb',
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO skills (name, category, proficiency, sort_order) VALUES
  ('Web Development', 'Technical', 95, 1),
  ('React / Next.js', 'Technical', 90, 2),
  ('Node.js', 'Technical', 85, 3),
  ('CCTV Installation', 'Technical', 90, 4),
  ('Network Setup', 'Technical', 85, 5),
  ('Logo Design', 'Creative', 80, 6),
  ('UI/UX Design', 'Creative', 85, 7),
  ('Project Management', 'Soft Skills', 90, 8);

-- ============================================
-- TESTIMONIALS
-- ============================================
CREATE TABLE testimonials (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  client_name TEXT NOT NULL,
  client_title TEXT,
  client_company TEXT,
  client_avatar TEXT,
  content TEXT NOT NULL,
  rating INTEGER DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  service_type TEXT,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  is_featured BOOLEAN DEFAULT true,
  is_published BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO testimonials (client_name, client_title, client_company, content, rating, is_featured) VALUES
  ('John Mugisha', 'Director', 'Bright School', 'Emerson built an amazing school management system for us. Very professional, delivered on time and the quality exceeded our expectations!', 5, true),
  ('Marie Uwimana', 'Owner', 'Fresh Mart', 'The logo design was exactly what we needed. Emerson understood our brand vision perfectly and delivered outstanding results.', 5, true),
  ('James Habimana', 'Manager', 'ABC Office', 'Excellent CCTV installation service. Everything works perfectly and Emerson was very professional throughout the entire process.', 5, true),
  ('Sarah Ingabire', 'CEO', 'Corner Rwanda', 'Our e-commerce website has transformed our business. Sales have increased significantly since launch. Highly recommended!', 5, true);

-- ============================================
-- BLOG
-- ============================================
CREATE TABLE blog_categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  color TEXT DEFAULT '#2563eb',
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE blog_posts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  excerpt TEXT,
  content TEXT,
  cover_image TEXT,
  category_id UUID REFERENCES blog_categories(id) ON DELETE SET NULL,
  author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_featured BOOLEAN DEFAULT false,
  reading_time INTEGER DEFAULT 5,
  view_count INTEGER DEFAULT 0,
  seo_title TEXT,
  seo_description TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE blog_tags (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL
);

CREATE TABLE blog_post_tags (
  post_id UUID REFERENCES blog_posts(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES blog_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

INSERT INTO blog_categories (name, slug, color, sort_order) VALUES
  ('Technology', 'technology', '#2563eb', 1),
  ('Business', 'business', '#7c3aed', 2),
  ('Design', 'design', '#059669', 3),
  ('Tips & Tricks', 'tips-tricks', '#d97706', 4);

-- ============================================
-- FAQs
-- ============================================
CREATE TABLE faqs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT DEFAULT 'General',
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO faqs (question, answer, category, sort_order) VALUES
  ('How long does a website take to build?', 'Depending on the complexity, a basic website takes 1-2 weeks, while a complex web application can take 4-8 weeks or more.', 'Services', 1),
  ('Do you offer maintenance after project completion?', 'Yes! I provide ongoing support and maintenance packages to keep your website running smoothly.', 'Services', 2),
  ('What is your payment process?', 'I typically require a 50% deposit before starting work, with the remainder due upon project completion.', 'Payment', 3),
  ('Can I update my website content myself?', 'Yes, I build websites with easy-to-use content management systems so you can update content without technical knowledge.', 'Technical', 4);

-- ============================================
-- MESSAGES / CONTACT FORM
-- ============================================
CREATE TABLE messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  service_interest TEXT,
  status TEXT DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied', 'archived')),
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- NAVIGATION
-- ============================================
CREATE TABLE navigation (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  label TEXT NOT NULL,
  href TEXT NOT NULL,
  parent_id UUID REFERENCES navigation(id) ON DELETE CASCADE,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  open_in_new_tab BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO navigation (label, href, sort_order, is_active) VALUES
  ('Home', '/', 1, true),
  ('Services', '/services', 2, true),
  ('Portfolio', '/portfolio', 3, true),
  ('Activities', '/activities', 4, true),
  ('Blog', '/blog', 5, true),
  ('About', '/about', 6, true),
  ('Contact', '/contact', 7, true);

-- ============================================
-- FOOTER LINKS
-- ============================================
CREATE TABLE footer_links (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  section TEXT NOT NULL,
  label TEXT NOT NULL,
  href TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO footer_links (section, label, href, sort_order) VALUES
  ('Quick Links', 'Home', '/', 1),
  ('Quick Links', 'Services', '/services', 2),
  ('Quick Links', 'Portfolio', '/portfolio', 3),
  ('Quick Links', 'Blog', '/blog', 4),
  ('Quick Links', 'Contact', '/contact', 5),
  ('Services', 'Website Development', '/services/website-development', 1),
  ('Services', 'Logo Design', '/services/logo-design', 2),
  ('Services', 'CCTV Installation', '/services/cctv-installation', 3),
  ('Services', 'Mobile Apps', '/services/mobile-app-development', 4),
  ('Legal', 'Privacy Policy', '/privacy', 1),
  ('Legal', 'Terms of Service', '/terms', 2);

-- ============================================
-- MEDIA LIBRARY
-- ============================================
CREATE TABLE media_library (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  original_name TEXT,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  width INTEGER,
  height INTEGER,
  folder TEXT DEFAULT 'uploads',
  alt_text TEXT,
  tags TEXT[],
  is_used BOOLEAN DEFAULT false,
  uploaded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- VISITOR LOGS
-- ============================================
CREATE TABLE visitor_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  page_path TEXT,
  referrer TEXT,
  user_agent TEXT,
  ip_address TEXT,
  country TEXT,
  city TEXT,
  device_type TEXT,
  browser TEXT,
  os TEXT,
  session_id TEXT,
  duration INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SEO SETTINGS
-- ============================================
CREATE TABLE seo_settings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  page TEXT UNIQUE NOT NULL,
  title TEXT,
  description TEXT,
  keywords TEXT,
  og_image TEXT,
  og_title TEXT,
  og_description TEXT,
  twitter_card TEXT DEFAULT 'summary_large_image',
  canonical_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO seo_settings (page, title, description) VALUES
  ('home', 'PC Navigator - Technology Solutions & Creative Services', 'Professional technology solutions for businesses and individuals including web development, CCTV, networking, logo design and more.'),
  ('about', 'About - PC Navigator', 'Learn more about PC Navigator and our mission to deliver quality technology solutions.'),
  ('services', 'Services - PC Navigator', 'Professional technology and creative services tailored to your needs.'),
  ('portfolio', 'Portfolio - PC Navigator', 'View our completed projects across web development, CCTV, networking, and design.'),
  ('contact', 'Contact - PC Navigator', 'Get in touch with PC Navigator for your technology and creative service needs.');

-- ============================================
-- WHY CHOOSE ME SECTION
-- ============================================
CREATE TABLE value_propositions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT 'star',
  icon_color TEXT DEFAULT '#2563eb',
  icon_bg TEXT DEFAULT '#eff6ff',
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO value_propositions (title, description, icon, icon_color, icon_bg, sort_order) VALUES
  ('Quality Work', 'I deliver high quality work that meets your needs.', 'shield-check', '#2563eb', '#eff6ff', 1),
  ('On Time Delivery', 'I respect deadlines and always deliver on time.', 'clock', '#059669', '#ecfdf5', 2),
  ('Affordable Prices', 'Quality services at competitive prices.', 'dollar-sign', '#d97706', '#fffbeb', 3),
  ('Ongoing Support', 'I provide support even after project completion.', 'headphones', '#dc2626', '#fef2f2', 4);

-- ============================================
-- PRICING PLANS
-- ============================================
CREATE TABLE pricing_plans (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  billing_period TEXT DEFAULT 'one-time',
  features JSONB,
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_category ON projects(category_id);
CREATE INDEX idx_projects_featured ON projects(is_featured);
CREATE INDEX idx_projects_slug ON projects(slug);
CREATE INDEX idx_services_published ON services(is_published);
CREATE INDEX idx_services_slug ON services(slug);
CREATE INDEX idx_blog_posts_status ON blog_posts(status);
CREATE INDEX idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX idx_activities_date ON activities(activity_date);
CREATE INDEX idx_visitor_logs_created ON visitor_logs(created_at);
CREATE INDEX idx_messages_status ON messages(status);
CREATE INDEX idx_gallery_images_album ON gallery_images(album_id);
CREATE INDEX idx_gallery_images_category ON gallery_images(category_id);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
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

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_post_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE navigation ENABLE ROW LEVEL SECURITY;
ALTER TABLE footer_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitor_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE value_propositions ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_plans ENABLE ROW LEVEL SECURITY;

-- PUBLIC READ policies (for public-facing content)
CREATE POLICY "Public read settings" ON settings FOR SELECT USING (true);
CREATE POLICY "Public read social_links" ON social_links FOR SELECT USING (is_active = true);
CREATE POLICY "Public read statistics" ON statistics FOR SELECT USING (is_active = true);
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (is_active = true);
CREATE POLICY "Public read services" ON services FOR SELECT USING (is_published = true);
CREATE POLICY "Public read service_features" ON service_features FOR SELECT USING (true);
CREATE POLICY "Public read service_gallery" ON service_gallery FOR SELECT USING (true);
CREATE POLICY "Public read published projects" ON projects FOR SELECT USING (status = 'published');
CREATE POLICY "Public read project_images" ON project_images FOR SELECT USING (true);
CREATE POLICY "Public read project_technologies" ON project_technologies FOR SELECT USING (true);
CREATE POLICY "Public read project_tags" ON project_tags FOR SELECT USING (true);
CREATE POLICY "Public read gallery_albums" ON gallery_albums FOR SELECT USING (is_active = true);
CREATE POLICY "Public read gallery_images" ON gallery_images FOR SELECT USING (is_active = true);
CREATE POLICY "Public read activities" ON activities FOR SELECT USING (visibility = 'public');
CREATE POLICY "Public read activity_images" ON activity_images FOR SELECT USING (true);
CREATE POLICY "Public read skills" ON skills FOR SELECT USING (is_active = true);
CREATE POLICY "Public read testimonials" ON testimonials FOR SELECT USING (is_published = true);
CREATE POLICY "Public read blog_categories" ON blog_categories FOR SELECT USING (is_active = true);
CREATE POLICY "Public read blog_posts" ON blog_posts FOR SELECT USING (status = 'published');
CREATE POLICY "Public read blog_tags" ON blog_tags FOR SELECT USING (true);
CREATE POLICY "Public read blog_post_tags" ON blog_post_tags FOR SELECT USING (true);
CREATE POLICY "Public read faqs" ON faqs FOR SELECT USING (is_active = true);
CREATE POLICY "Public read navigation" ON navigation FOR SELECT USING (is_active = true);
CREATE POLICY "Public read footer_links" ON footer_links FOR SELECT USING (is_active = true);
CREATE POLICY "Public read technologies" ON technologies FOR SELECT USING (true);
CREATE POLICY "Public read value_propositions" ON value_propositions FOR SELECT USING (is_active = true);
CREATE POLICY "Public read pricing_plans" ON pricing_plans FOR SELECT USING (is_active = true);
CREATE POLICY "Public read seo_settings" ON seo_settings FOR SELECT USING (true);

-- INSERT for public (contact form, visitor logs)
CREATE POLICY "Anyone can insert messages" ON messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can log visits" ON visitor_logs FOR INSERT WITH CHECK (true);

-- ADMIN WRITE policies (authenticated users)
CREATE POLICY "Admin full access profiles" ON profiles FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write settings" ON settings FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write social_links" ON social_links FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write statistics" ON statistics FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write categories" ON categories FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write services" ON services FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write service_features" ON service_features FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write service_gallery" ON service_gallery FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write projects" ON projects FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write project_images" ON project_images FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write project_technologies" ON project_technologies FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write project_tags" ON project_tags FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write gallery_albums" ON gallery_albums FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write gallery_images" ON gallery_images FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write activities" ON activities FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write activity_images" ON activity_images FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write skills" ON skills FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write testimonials" ON testimonials FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write blog_categories" ON blog_categories FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write blog_posts" ON blog_posts FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write blog_tags" ON blog_tags FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write blog_post_tags" ON blog_post_tags FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write faqs" ON faqs FOR ALL USING (public.is_admin());
CREATE POLICY "Admin read messages" ON messages FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin update messages" ON messages FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admin write navigation" ON navigation FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write footer_links" ON footer_links FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write media_library" ON media_library FOR ALL USING (public.is_admin());
CREATE POLICY "Admin read visitor_logs" ON visitor_logs FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin write seo_settings" ON seo_settings FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write technologies" ON technologies FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write value_propositions" ON value_propositions FOR ALL USING (public.is_admin());
CREATE POLICY "Admin write pricing_plans" ON pricing_plans FOR ALL USING (public.is_admin());

-- ============================================
-- STORAGE BUCKETS
-- ============================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('media', 'media', true, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'application/pdf']),
  ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']);

-- Storage policies
CREATE POLICY "Public read media" ON storage.objects FOR SELECT USING (bucket_id = 'media');
CREATE POLICY "Auth upload media" ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'media'
  AND public.is_admin()
);
CREATE POLICY "Auth delete media" ON storage.objects FOR DELETE USING (bucket_id = 'media' AND public.is_admin());
CREATE POLICY "Public read avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Auth upload avatars" ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'avatars'
  AND public.is_admin()
);
-- ============================================
-- FUNCTIONS
-- ============================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to tables with updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON services FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_activities_updated_at BEFORE UPDATE ON activities FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_blog_posts_updated_at BEFORE UPDATE ON blog_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_gallery_albums_updated_at BEFORE UPDATE ON gallery_albums FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_messages_updated_at BEFORE UPDATE ON messages FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_seo_settings_updated_at BEFORE UPDATE ON seo_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, avatar_url)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
