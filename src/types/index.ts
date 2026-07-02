export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: 'admin' | 'user'
  bio: string | null
  phone: string | null
  website: string | null
  created_at: string
  updated_at: string
}

export interface Setting {
  id: string
  key: string
  value: any
  category: string
  created_at: string
  updated_at: string
}

export interface SocialLink {
  id: string
  platform: string
  url: string
  icon: string | null
  is_active: boolean
  sort_order: number
}

export interface Statistic {
  id: string
  label: string
  value: string
  icon: string | null
  color: string
  sort_order: number
  is_active: boolean
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  icon: string | null
  color: string
  type: 'project' | 'service' | 'gallery' | 'activity' | 'blog'
  is_active: boolean
  sort_order: number
}

export interface Service {
  id: string
  title: string
  slug: string
  description: string | null
  short_description: string | null
  category_id: string | null
  price: number | null
  currency: string
  duration: string | null
  cover_image: string | null
  icon: string
  icon_color: string
  seo_title: string | null
  seo_description: string | null
  is_featured: boolean
  is_published: boolean
  sort_order: number
  view_count: number
  created_at: string
  updated_at: string
  features?: ServiceFeature[]
  gallery?: ServiceGallery[]
  category?: Category
}

export interface ServiceFeature {
  id: string
  service_id: string
  feature: string
  sort_order: number
}

export interface ServiceGallery {
  id: string
  service_id: string
  image_url: string
  caption: string | null
  sort_order: number
}

export interface Project {
  id: string
  title: string
  slug: string
  description: string | null
  short_description: string | null
  client: string | null
  category_id: string | null
  location: string | null
  completion_date: string | null
  price: number | null
  currency: string
  status: 'draft' | 'published' | 'archived'
  is_featured: boolean
  github_url: string | null
  live_url: string | null
  video_url: string | null
  thumbnail: string | null
  view_count: number
  download_count: number
  seo_title: string | null
  seo_description: string | null
  sort_order: number
  created_at: string
  updated_at: string
  images?: ProjectImage[]
  technologies?: ProjectTechnology[]
  tags?: ProjectTag[]
  category?: Category
}

export interface ProjectImage {
  id: string
  project_id: string
  image_url: string
  caption: string | null
  is_cover: boolean
  sort_order: number
}

export interface ProjectTechnology {
  id: string
  project_id: string
  technology_id: string | null
  technology_name: string | null
}

export interface ProjectTag {
  id: string
  project_id: string
  tag: string
}

export interface GalleryAlbum {
  id: string
  name: string
  slug: string
  description: string | null
  cover_image: string | null
  is_active: boolean
  sort_order: number
  images?: GalleryImage[]
}

export interface GalleryImage {
  id: string
  album_id: string | null
  title: string | null
  description: string | null
  image_url: string
  thumbnail_url: string | null
  category_id: string | null
  tags: string[] | null
  width: number | null
  height: number | null
  file_size: number | null
  is_featured: boolean
  is_active: boolean
  sort_order: number
  view_count: number
  created_at: string
  album?: GalleryAlbum
  category?: Category
}

export interface Activity {
  id: string
  title: string
  description: string | null
  category_id: string | null
  activity_date: string
  location: string | null
  video_url: string | null
  visibility: 'public' | 'private'
  is_featured: boolean
  tags: string[] | null
  view_count: number
  created_at: string
  updated_at: string
  images?: ActivityImage[]
  category?: Category
}

export interface ActivityImage {
  id: string
  activity_id: string
  image_url: string
  caption: string | null
  sort_order: number
}

export interface Skill {
  id: string
  name: string
  category: string
  proficiency: number
  icon: string | null
  color: string
  is_active: boolean
  sort_order: number
}

export interface Testimonial {
  id: string
  client_name: string
  client_title: string | null
  client_company: string | null
  client_avatar: string | null
  content: string
  rating: number
  service_type: string | null
  project_id: string | null
  is_featured: boolean
  is_published: boolean
  sort_order: number
  created_at: string
}

export interface BlogCategory {
  id: string
  name: string
  slug: string
  description: string | null
  color: string
  is_active: boolean
  sort_order: number
}

export interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string | null
  cover_image: string | null
  category_id: string | null
  author_id: string | null
  status: 'draft' | 'published' | 'archived'
  is_featured: boolean
  reading_time: number
  view_count: number
  seo_title: string | null
  seo_description: string | null
  published_at: string | null
  created_at: string
  updated_at: string
  category?: BlogCategory
  author?: Profile
  tags?: BlogTag[]
}

export interface BlogTag {
  id: string
  name: string
  slug: string
}

export interface FAQ {
  id: string
  question: string
  answer: string
  category: string
  sort_order: number
  is_active: boolean
}

export interface Message {
  id: string
  name: string
  email: string
  phone: string | null
  subject: string | null
  message: string
  service_interest: string | null
  status: 'unread' | 'read' | 'replied' | 'archived'
  ip_address: string | null
  created_at: string
  updated_at: string
}

export interface NavItem {
  id: string
  label: string
  href: string
  parent_id: string | null
  sort_order: number
  is_active: boolean
  open_in_new_tab: boolean
  children?: NavItem[]
}

export interface FooterLink {
  id: string
  section: string
  label: string
  href: string
  sort_order: number
  is_active: boolean
}

export interface MediaFile {
  id: string
  name: string
  original_name: string | null
  file_url: string
  file_type: string
  file_size: number | null
  mime_type: string | null
  width: number | null
  height: number | null
  folder: string
  alt_text: string | null
  tags: string[] | null
  is_used: boolean
  created_at: string
}

export interface ValueProposition {
  id: string
  title: string
  description: string | null
  icon: string
  icon_color: string
  icon_bg: string
  sort_order: number
  is_active: boolean
}

export interface SeoSetting {
  id: string
  page: string
  title: string | null
  description: string | null
  keywords: string | null
  og_image: string | null
  og_title: string | null
  og_description: string | null
  twitter_card: string
  canonical_url: string | null
}

export interface VisitorLog {
  id: string
  page_path: string | null
  referrer: string | null
  user_agent: string | null
  ip_address: string | null
  country: string | null
  city: string | null
  device_type: string | null
  browser: string | null
  os: string | null
  session_id: string | null
  duration: number | null
  created_at: string
}

export interface DashboardStats {
  totalProjects: number
  totalServices: number
  totalMessages: number
  unreadMessages: number
  totalViews: number
  recentProjects: Project[]
  recentMessages: Message[]
  recentActivities: Activity[]
}

export interface PaginatedResult<T> {
  data: T[]
  count: number
  page: number
  pageSize: number
  totalPages: number
}

export interface SearchResult {
  type: 'project' | 'service' | 'activity' | 'blog'
  id: string
  title: string
  description: string | null
  slug: string
  thumbnail: string | null
  category: string | null
  date: string
}
