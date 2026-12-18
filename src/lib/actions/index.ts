'use server'

import { createPublicClient } from '@/lib/supabase/public'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Activity, BlogPost, Message } from '@/types'
import { requireUser } from '@/lib/auth'
import { z } from 'zod'

// ---- ACTIVITIES ----
export async function getActivities(ownerId: string, options?: { limit?: number; page?: number; category?: string; featured?: boolean }) {
  const supabase = createPublicClient()
  const { limit = 10, page = 1, category, featured } = options ?? {}

  let query = supabase
    .from('activities')
    .select(`*, category:categories(*), images:activity_images(*)`, { count: 'exact' }).eq('owner_id', ownerId)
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

export async function getRecentActivities(ownerId: string, limit = 5) {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('activities')
    .select(`*, category:categories(*), images:activity_images(*)`).eq('owner_id', ownerId)
    .eq('visibility', 'public')
    .order('activity_date', { ascending: false })
    .limit(limit)
  return data ?? []
}

export async function getActivityById(id: string): Promise<Activity | null> {
  const { supabase, user } = await requireUser()
  const { data, error } = await supabase
    .from('activities')
    .select(`*, category:categories(*), images:activity_images(*)`).eq('owner_id', user.id)
    .eq('id', id)
    .single()

  if (error) return null
  return data
}

export async function createActivity(activityData: Partial<Activity>, imageUrls: string[]) {
  const { supabase } = await requireUser()

  const { data, error } = await supabase.from('activities').insert(activityData).select().single()
  if (error) throw error

  if (imageUrls.length > 0) {
    const { error: imageError } = await supabase.from('activity_images').insert(
      imageUrls.map((url, i) => ({ activity_id: data.id, image_url: url, sort_order: i }))
    )
    if (imageError) throw imageError
  }

  revalidatePath('/[username]', 'layout')
  return { success: true, data }
}

export async function updateActivity(id: string, updates: Partial<Activity>, imageUrls?: string[]) {
  const { supabase } = await requireUser()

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

  revalidatePath('/[username]', 'layout')
  return { success: true, data }
}

export async function deleteActivity(id: string) {
  const { supabase } = await requireUser()

  const { error } = await supabase.from('activities').delete().eq('id', id)
  if (error) throw error

  revalidatePath('/[username]', 'layout')
  return { success: true }
}

// ---- BLOG ----
export async function getBlogPosts(ownerId: string, options?: { limit?: number; page?: number; category?: string; featured?: boolean; search?: string }) {
  const supabase = createPublicClient()
  const { limit = 9, page = 1, category, featured, search } = options ?? {}

  let query = supabase
    .from('blog_posts')
    .select(`*, category:blog_categories(*), author:profiles!blog_posts_author_id_fkey(*)`, { count: 'exact' }).eq('owner_id', ownerId)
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

export async function getBlogPostBySlug(ownerId: string, slug: string): Promise<BlogPost | null> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('blog_posts')
    .select(`*, category:blog_categories(*), author:profiles!blog_posts_author_id_fkey(*)`).eq('owner_id', ownerId)
    .eq('slug', slug)
    .eq('status', 'published')
    .single()

  if (error) return null
  await supabase.rpc('increment_blog_view', { p_post_id: data.id })
  return data
}

export async function getBlogCategories() {
  const { supabase, user } = await requireUser()
  const { data, error } = await supabase.from('blog_categories').select('*').eq('owner_id', user.id).eq('is_active', true).order('sort_order')
  if (error) throw error
  return data ?? []
}

export async function getBlogPostById(id: string): Promise<BlogPost | null> {
  const { supabase, user } = await requireUser()
  const { data, error } = await supabase
    .from('blog_posts')
    .select(`*, category:blog_categories(*)`).eq('owner_id', user.id)
    .eq('id', id)
    .single()

  if (error) return null
  return data
}

export async function createBlogPost(postData: Partial<BlogPost>) {
  const { supabase, user } = await requireUser()

  const payload = { ...postData, author_id: user.id }
  if (payload.status === 'published' && !payload.published_at) {
    payload.published_at = new Date().toISOString()
  }

  const { data, error } = await supabase.from('blog_posts').insert(payload).select().single()
  if (error) throw error

  revalidatePath('/[username]', 'layout')
  return { success: true, data }
}

export async function updateBlogPost(id: string, updates: Partial<BlogPost>) {
  const { supabase } = await requireUser()

  if (updates.status === 'published' && !updates.published_at) {
    updates.published_at = new Date().toISOString()
  }

  const { data, error } = await supabase.from('blog_posts').update(updates).eq('id', id).select().single()
  if (error) throw error

  revalidatePath('/[username]', 'layout')
  return { success: true, data }
}

export async function deleteBlogPost(id: string) {
  const { supabase } = await requireUser()

  const { error } = await supabase.from('blog_posts').delete().eq('id', id)
  if (error) throw error

  revalidatePath('/[username]', 'layout')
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

export async function submitContactForm(ownerId: string, formData: {
  name: string
  email: string
  phone?: string
  subject?: string
  message: string
  service_interest?: string
  website?: string
}) {
  // hidden field that only bots fill in: pretend it worked and drop the message
  if (formData.website) return { success: true }
  const parsed = contactSchema.safeParse(formData)
  if (!parsed.success) throw new Error('Please check the contact form fields and try again.')
  const supabase = await createClient()
  const { error } = await supabase.from('messages').insert({ ...parsed.data, owner_id: ownerId })
  if (error) throw error
  return { success: true }
}

export async function getMessages(options?: { status?: string; limit?: number; page?: number }) {
  const { supabase, user } = await requireUser()
  const { status, limit = 20, page = 1 } = options ?? {}

  let query = supabase
    .from('messages')
    .select('*', { count: 'exact' }).eq('owner_id', user.id)
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)

  const from = (page - 1) * limit
  query = query.range(from, from + limit - 1)

  const { data, count, error } = await query
  if (error) throw error
  return { data: data ?? [], count: count ?? 0 }
}

export async function updateMessageStatus(id: string, status: Message['status']) {
  const { supabase } = await requireUser()
  const { error } = await supabase.from('messages').update({ status }).eq('id', id)
  if (error) throw error
  revalidatePath('/[username]', 'layout')
  return { success: true }
}

export async function deleteMessage(id: string) {
  const { supabase } = await requireUser()
  const { error } = await supabase.from('messages').delete().eq('id', id)
  if (error) throw error
  revalidatePath('/[username]', 'layout')
  return { success: true }
}

// ---- TESTIMONIALS ----
export async function getTestimonials(ownerId: string, featured = false) {
  const supabase = createPublicClient()
  let query = supabase
    .from('testimonials')
    .select('*').eq('owner_id', ownerId)
    .eq('is_published', true)
    .order('sort_order')

  if (featured) query = query.eq('is_featured', true)
  const { data } = await query
  return data ?? []
}

// ---- SEARCH ----
/** Approved portfolios whose username or name matches, from every user. */
export async function searchPortfolios(query: string) {
  const q = query.trim().slice(0, 60)
  if (q.length < 2) return []
  const { data } = await createPublicClient().rpc('search_portfolios', { q })
  return (data ?? []) as { username: string; display_name: string; headline: string | null; image: string | null }[]
}

export async function globalSearch(ownerId: string, query: string) {
  const supabase = createPublicClient()

  const [projects, services, activities, posts] = await Promise.all([
    supabase.from('projects').select('id, title, slug, short_description, thumbnail, created_at').eq('owner_id', ownerId).eq('status', 'published').ilike('title', `%${query}%`).limit(5),
    supabase.from('services').select('id, title, slug, short_description, cover_image, created_at').eq('owner_id', ownerId).eq('is_published', true).ilike('title', `%${query}%`).limit(5),
    supabase.from('activities').select('id, title, slug:id, description, activity_date').eq('owner_id', ownerId).eq('visibility', 'public').ilike('title', `%${query}%`).limit(5),
    supabase.from('blog_posts').select('id, title, slug, excerpt, cover_image, published_at').eq('owner_id', ownerId).eq('status', 'published').ilike('title', `%${query}%`).limit(5),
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
  const { supabase, user } = await requireUser()
  const since = new Date()
  since.setDate(since.getDate() - 30)

  const [projects, services, messages, blogPosts, activities, visitors] = await Promise.all([
    supabase.from('projects').select('id, client, view_count, status').eq('owner_id', user.id),
    supabase.from('services').select('id, view_count, is_published').eq('owner_id', user.id),
    supabase.from('messages').select('id, status').eq('owner_id', user.id),
    supabase.from('blog_posts').select('id, view_count').eq('owner_id', user.id),
    supabase.from('activities').select('id, view_count').eq('owner_id', user.id).eq('visibility', 'public'),
    supabase.from('visitor_logs').select('id, country, created_at').eq('owner_id', user.id).gte('created_at', since.toISOString()).order('created_at', { ascending: true }).limit(5000),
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
export async function getCategories(ownerId: string, type?: string) {
  const supabase = createPublicClient()
  let query = supabase.from('categories').select('*').eq('owner_id', ownerId).eq('is_active', true).order('sort_order')
  if (type) query = query.eq('type', type)
  const { data } = await query
  return data ?? []
}

export async function getFAQs(ownerId: string) {
  const supabase = createPublicClient()
  const { data } = await supabase.from('faqs').select('*').eq('owner_id', ownerId).eq('is_active', true).order('sort_order')
  return data ?? []
}

export async function getValuePropositions(ownerId: string) {
  const supabase = createPublicClient()
  const { data } = await supabase.from('value_propositions').select('*').eq('owner_id', ownerId).eq('is_active', true).order('sort_order')
  return data ?? []
}

export async function getSkills(ownerId: string) {
  const supabase = createPublicClient()
  const { data } = await supabase.from('skills').select('*').eq('owner_id', ownerId).eq('is_active', true).order('sort_order')
  return data ?? []
}

export async function getGalleryImages(ownerId: string, options?: { album?: string; limit?: number; page?: number }) {
  const supabase = createPublicClient()
  const { album, limit = 24, page = 1 } = options ?? {}

  let query = supabase
    .from('gallery_images')
    .select(`*, album:gallery_albums(*), category:categories(*)`, { count: 'exact' }).eq('owner_id', ownerId)
    .eq('is_active', true)
    .order('sort_order')

  if (album) query = query.eq('gallery_albums.slug', album)

  const from = (page - 1) * limit
  query = query.range(from, from + limit - 1)

  const { data, count, error } = await query
  if (error) throw error
  return { data: data ?? [], count: count ?? 0 }
}

export async function getGalleryAlbums(ownerId: string) {
  const supabase = createPublicClient()
  const { data } = await supabase.from('gallery_albums').select('*').eq('owner_id', ownerId).eq('is_active', true).order('sort_order')
  return data ?? []
}

const visitSchema = z.object({
  page_path: z.string().trim().min(1).max(500),
  referrer: z.string().trim().max(2000).optional(),
  user_agent: z.string().trim().max(1000).optional(),
  session_id: z.string().trim().max(200).optional(),
})

export async function logVisit(ownerId: string, data: { page_path: string; referrer?: string; user_agent?: string; session_id?: string }) {
  const parsed = visitSchema.safeParse(data)
  if (!parsed.success) return { success: false }
  const supabase = await createClient()
  await supabase.from('visitor_logs').insert({ ...parsed.data, owner_id: ownerId })
  return { success: true }
}
