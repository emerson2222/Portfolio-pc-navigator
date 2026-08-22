'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Activity, BlogPost, Message } from '@/types'
import { requireAdmin } from '@/lib/auth'
import { z } from 'zod'

// ---- ACTIVITIES ----
export async function getActivities(options?: { limit?: number; page?: number; category?: string; featured?: boolean }) {
  const supabase = await createClient()
  const { limit = 10, page = 1, category, featured } = options ?? {}

  let query = supabase
    .from('activities')
    .select(`*, category:categories(*), images:activity_images(*)`, { count: 'exact' })
    .eq('visibility', 'public')
    .order('activity_date', { ascending: false })

  if (category) query = query.eq('categories.slug', category)
  if (featured) query = query.eq('is_featured', true)

  const from = (page - 1) * limit
  query = query.range(from, from + limit - 1)

  const { data, count, error } = await query
  if (error) throw error
  return { data: data ?? [], count: count ?? 0, page, pageSize: limit }
}

export async function getRecentActivities(limit = 5) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('activities')
    .select(`*, category:categories(*), images:activity_images(*)`)
    .eq('visibility', 'public')
    .order('activity_date', { ascending: false })
    .limit(limit)
  return data ?? []
}

export async function getActivityById(id: string): Promise<Activity | null> {
  const { supabase } = await requireAdmin()
  const { data, error } = await supabase
    .from('activities')
    .select(`*, category:categories(*), images:activity_images(*)`)
    .eq('id', id)
    .single()

  if (error) return null
  return data
}

export async function createActivity(activityData: Partial<Activity>, imageUrls: string[]) {
  const { supabase } = await requireAdmin()

  const { data, error } = await supabase.from('activities').insert(activityData).select().single()
  if (error) throw error

  if (imageUrls.length > 0) {
    const { error: imageError } = await supabase.from('activity_images').insert(
      imageUrls.map((url, i) => ({ activity_id: data.id, image_url: url, sort_order: i }))
    )
    if (imageError) throw imageError
  }

  revalidatePath('/activities')
  revalidatePath('/dashboard/activities')
  return { success: true, data }
}

export async function updateActivity(id: string, updates: Partial<Activity>, imageUrls?: string[]) {
  const { supabase } = await requireAdmin()

  const { data, error } = await supabase.from('activities').update(updates).eq('id', id).select().single()
  if (error) throw error

  if (imageUrls !== undefined) {
    const { error: deleteImagesError } = await supabase.from('activity_images').delete().eq('activity_id', id)
    if (deleteImagesError) throw deleteImagesError
    if (imageUrls.length > 0) {
      const { error: imageError } = await supabase.from('activity_images').insert(
        imageUrls.map((url, i) => ({ activity_id: id, image_url: url, sort_order: i }))
      )
      if (imageError) throw imageError
    }
  }

  revalidatePath('/activities')
  revalidatePath('/dashboard/activities')
  return { success: true, data }
}

export async function deleteActivity(id: string) {
  const { supabase } = await requireAdmin()

  const { error } = await supabase.from('activities').delete().eq('id', id)
  if (error) throw error

  revalidatePath('/activities')
  return { success: true }
}

// ---- BLOG ----
export async function getBlogPosts(options?: { limit?: number; page?: number; category?: string; featured?: boolean; search?: string }) {
  const supabase = await createClient()
  const { limit = 9, page = 1, category, featured, search } = options ?? {}

  let query = supabase
    .from('blog_posts')
    .select(`*, category:blog_categories(*), author:profiles(*)`, { count: 'exact' })
    .eq('status', 'published')
    .order('published_at', { ascending: false })

  if (category) query = query.eq('blog_categories.slug', category)
  if (featured) query = query.eq('is_featured', true)
  if (search) query = query.ilike('title', `%${search}%`)

  const from = (page - 1) * limit
  query = query.range(from, from + limit - 1)

  const { data, count, error } = await query
  if (error) throw error
  return { data: data ?? [], count: count ?? 0, page, pageSize: limit }
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('blog_posts')
    .select(`*, category:blog_categories(*), author:profiles(*)`)
    .eq('slug', slug)
    .eq('status', 'published')
    .single()

  if (error) return null
  await supabase.rpc('increment_blog_view', { p_post_id: data.id })
  return data
}

export async function getBlogCategories() {
  const { supabase } = await requireAdmin()
  const { data, error } = await supabase.from('blog_categories').select('*').eq('is_active', true).order('sort_order')
  if (error) throw error
  return data ?? []
}

export async function getBlogPostById(id: string): Promise<BlogPost | null> {
  const { supabase } = await requireAdmin()
  const { data, error } = await supabase
    .from('blog_posts')
    .select(`*, category:blog_categories(*)`)
    .eq('id', id)
    .single()

  if (error) return null
  return data
}

export async function createBlogPost(postData: Partial<BlogPost>) {
  const { supabase, user } = await requireAdmin()

  const payload = { ...postData, author_id: user.id }
  if (payload.status === 'published' && !payload.published_at) {
    payload.published_at = new Date().toISOString()
  }

  const { data, error } = await supabase.from('blog_posts').insert(payload).select().single()
  if (error) throw error

  revalidatePath('/blog')
  revalidatePath('/dashboard/blog')
  return { success: true, data }
}

export async function updateBlogPost(id: string, updates: Partial<BlogPost>) {
  const { supabase } = await requireAdmin()

  if (updates.status === 'published' && !updates.published_at) {
    updates.published_at = new Date().toISOString()
  }

  const { data, error } = await supabase.from('blog_posts').update(updates).eq('id', id).select().single()
  if (error) throw error

  revalidatePath('/blog')
  return { success: true, data }
}

export async function deleteBlogPost(id: string) {
  const { supabase } = await requireAdmin()

  const { error } = await supabase.from('blog_posts').delete().eq('id', id)
  if (error) throw error

  revalidatePath('/blog')
  return { success: true }
}

// ---- MESSAGES ----
const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40).optional(),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(1).max(5000),
  service_interest: z.string().trim().max(120).optional(),
})

export async function submitContactForm(formData: {
  name: string
  email: string
  phone?: string
  subject?: string
  message: string
  service_interest?: string
}) {
  const parsed = contactSchema.safeParse(formData)
  if (!parsed.success) throw new Error('Please check the contact form fields and try again.')
  const supabase = await createClient()
  const { error } = await supabase.from('messages').insert(parsed.data)
  if (error) throw error
  return { success: true }
}

export async function getMessages(options?: { status?: string; limit?: number; page?: number }) {
  const { supabase } = await requireAdmin()
  const { status, limit = 20, page = 1 } = options ?? {}

  let query = supabase
    .from('messages')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)

  const from = (page - 1) * limit
  query = query.range(from, from + limit - 1)

  const { data, count, error } = await query
  if (error) throw error
  return { data: data ?? [], count: count ?? 0 }
}

export async function updateMessageStatus(id: string, status: Message['status']) {
  const { supabase } = await requireAdmin()
  const { error } = await supabase.from('messages').update({ status }).eq('id', id)
  if (error) throw error
  revalidatePath('/dashboard/messages')
  return { success: true }
}

export async function deleteMessage(id: string) {
  const { supabase } = await requireAdmin()
  const { error } = await supabase.from('messages').delete().eq('id', id)
  if (error) throw error
  revalidatePath('/dashboard/messages')
  return { success: true }
}

// ---- TESTIMONIALS ----
export async function getTestimonials(featured = false) {
  const supabase = await createClient()
  let query = supabase
    .from('testimonials')
    .select('*')
    .eq('is_published', true)
    .order('sort_order')

  if (featured) query = query.eq('is_featured', true)
  const { data } = await query
  return data ?? []
}

// ---- SEARCH ----
export async function globalSearch(query: string) {
  const supabase = await createClient()

  const [projects, services, activities, posts] = await Promise.all([
    supabase.from('projects').select('id, title, slug, short_description, thumbnail, created_at').eq('status', 'published').ilike('title', `%${query}%`).limit(5),
    supabase.from('services').select('id, title, slug, short_description, cover_image, created_at').eq('is_published', true).ilike('title', `%${query}%`).limit(5),
    supabase.from('activities').select('id, title, slug:id, description, activity_date').eq('visibility', 'public').ilike('title', `%${query}%`).limit(5),
    supabase.from('blog_posts').select('id, title, slug, excerpt, cover_image, published_at').eq('status', 'published').ilike('title', `%${query}%`).limit(5),
  ])

  return {
    projects: (projects.data ?? []).map(p => ({ ...p, type: 'project' as const })),
    services: (services.data ?? []).map(s => ({ ...s, type: 'service' as const })),
    activities: (activities.data ?? []).map(a => ({ ...a, type: 'activity' as const })),
    posts: (posts.data ?? []).map(b => ({ ...b, type: 'blog' as const })),
  }
}

// ---- DASHBOARD STATS ----
export async function getDashboardStats() {
  const { supabase } = await requireAdmin()
  const since = new Date()
  since.setDate(since.getDate() - 30)

  const [projects, services, messages, blogPosts, activities, visitors] = await Promise.all([
    supabase.from('projects').select('id, client, view_count, status'),
    supabase.from('services').select('id, view_count, is_published'),
    supabase.from('messages').select('id, status'),
    supabase.from('blog_posts').select('id, view_count'),
    supabase.from('activities').select('id, view_count').eq('visibility', 'public'),
    supabase.from('visitor_logs').select('id, country, created_at').gte('created_at', since.toISOString()).order('created_at', { ascending: true }).limit(5000),
  ])

  const allProjects = projects.data ?? []
  const allServices = services.data ?? []
  const allBlogPosts = blogPosts.data ?? []
  const allActivities = activities.data ?? []
  const visitorRows = visitors.data ?? []
  const totalViews = [...allProjects, ...allServices, ...allBlogPosts, ...allActivities]
    .reduce((total, row) => total + (Number(row.view_count) || 0), 0)
  const clients = new Set(allProjects.map(project => project.client?.trim()).filter(Boolean))
  const unreadMessages = (messages.data ?? []).filter(message => message.status === 'unread').length

  const dayKey = (value: string) => value.slice(0, 10)
  const dayFormatter = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' })
  const visitorByDay = new Map<string, number>()
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - offset)
    visitorByDay.set(dayKey(date.toISOString()), 0)
  }
  visitorRows.forEach(visitor => {
    const key = dayKey(visitor.created_at)
    if (visitorByDay.has(key)) visitorByDay.set(key, (visitorByDay.get(key) ?? 0) + 1)
  })
  const visitorData = Array.from(visitorByDay.entries()).map(([key, count]) => ({
    date: dayFormatter.format(new Date(`${key}T00:00:00`)),
    visitors: count,
  }))

  const countryCounts = new Map<string, number>()
  visitorRows.forEach(visitor => {
    const country = visitor.country?.trim() || 'Unknown'
    countryCounts.set(country, (countryCounts.get(country) ?? 0) + 1)
  })
  const countryTotal = visitorRows.length || 1
  const countryData = Array.from(countryCounts.entries())
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([name, count], index) => ({
      name,
      value: Math.round((count / countryTotal) * 100),
      color: ['#2563eb', '#7c3aed', '#059669', '#d97706', '#94a3b8'][index],
    }))

  return {
    totalProjects: allProjects.filter(project => project.status === 'published').length,
    totalServices: allServices.filter(service => service.is_published).length,
    totalMessages: messages.data?.length ?? 0,
    unreadMessages,
    totalViews,
    totalVisits: visitorRows.length,
    totalClients: clients.size,
    visitorData,
    countryData,
    recentActivities: [],
  }
}

// ---- CATEGORIES ----
export async function getCategories(type?: string) {
  const supabase = await createClient()
  let query = supabase.from('categories').select('*').eq('is_active', true).order('sort_order')
  if (type) query = query.eq('type', type)
  const { data } = await query
  return data ?? []
}

export async function getFAQs() {
  const supabase = await createClient()
  const { data } = await supabase.from('faqs').select('*').eq('is_active', true).order('sort_order')
  return data ?? []
}

export async function getValuePropositions() {
  const supabase = await createClient()
  const { data } = await supabase.from('value_propositions').select('*').eq('is_active', true).order('sort_order')
  return data ?? []
}

export async function getSkills() {
  const supabase = await createClient()
  const { data } = await supabase.from('skills').select('*').eq('is_active', true).order('sort_order')
  return data ?? []
}

export async function getGalleryImages(options?: { album?: string; limit?: number; page?: number }) {
  const supabase = await createClient()
  const { album, limit = 24, page = 1 } = options ?? {}

  let query = supabase
    .from('gallery_images')
    .select(`*, album:gallery_albums(*), category:categories(*)`, { count: 'exact' })
    .eq('is_active', true)
    .order('sort_order')

  if (album) query = query.eq('gallery_albums.slug', album)

  const from = (page - 1) * limit
  query = query.range(from, from + limit - 1)

  const { data, count, error } = await query
  if (error) throw error
  return { data: data ?? [], count: count ?? 0 }
}

export async function getGalleryAlbums() {
  const supabase = await createClient()
  const { data } = await supabase.from('gallery_albums').select('*').eq('is_active', true).order('sort_order')
  return data ?? []
}

const visitSchema = z.object({
  page_path: z.string().trim().min(1).max(500),
  referrer: z.string().trim().max(2000).optional(),
  user_agent: z.string().trim().max(1000).optional(),
  session_id: z.string().trim().max(200).optional(),
})

export async function logVisit(data: { page_path: string; referrer?: string; user_agent?: string; session_id?: string }) {
  const parsed = visitSchema.safeParse(data)
  if (!parsed.success) return { success: false }
  const supabase = await createClient()
  await supabase.from('visitor_logs').insert(parsed.data)
  return { success: true }
}
