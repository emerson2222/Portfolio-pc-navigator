'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Project } from '@/types'

export async function getProjects(options?: {
  status?: string
  category?: string
  featured?: boolean
  limit?: number
  page?: number
  search?: string
}) {
  const supabase = await createClient()
  const { status = 'published', category, featured, limit = 12, page = 1, search } = options ?? {}

  let query = supabase
    .from('projects')
    .select(`*, category:categories(*), images:project_images(*), tags:project_tags(*)`, { count: 'exact' })
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)
  if (category) query = query.eq('categories.slug', category)
  if (featured) query = query.eq('is_featured', true)
  if (search) query = query.ilike('title', `%${search}%`)

  const from = (page - 1) * limit
  query = query.range(from, from + limit - 1)

  const { data, error, count } = await query
  if (error) throw error

  return { data: data ?? [], count: count ?? 0, page, pageSize: limit }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('projects')
    .select(`*, category:categories(*), images:project_images(*), technologies:project_technologies(*), tags:project_tags(*)`)
    .eq('slug', slug)
    .eq('status', 'published')
    .single()

  if (error) return null

  // Increment view count
  await supabase.from('projects').update({ view_count: (data.view_count || 0) + 1 }).eq('id', data.id)

  return data
}

export async function getFeaturedProjects(limit = 6) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('projects')
    .select(`*, category:categories(*), images:project_images(*)`)
    .eq('status', 'published')
    .eq('is_featured', true)
    .order('sort_order')
    .limit(limit)
  return data ?? []
}

export async function getRelatedProjects(projectId: string, categoryId: string | null, limit = 3) {
  const supabase = await createClient()
  let query = supabase
    .from('projects')
    .select(`*, category:categories(*), images:project_images(*)`)
    .eq('status', 'published')
    .neq('id', projectId)
    .limit(limit)

  if (categoryId) query = query.eq('category_id', categoryId)

  const { data } = await query
  return data ?? []
}

export async function createProject(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const projectData = {
    title: formData.get('title') as string,
    slug: formData.get('slug') as string,
    description: formData.get('description') as string,
    short_description: formData.get('short_description') as string,
    client: formData.get('client') as string,
    category_id: formData.get('category_id') as string || null,
    location: formData.get('location') as string,
    completion_date: formData.get('completion_date') as string || null,
    price: formData.get('price') ? Number(formData.get('price')) : null,
    currency: (formData.get('currency') as string) || 'USD',
    status: (formData.get('status') as string) || 'draft',
    is_featured: formData.get('is_featured') === 'true',
    github_url: formData.get('github_url') as string || null,
    live_url: formData.get('live_url') as string || null,
    video_url: formData.get('video_url') as string || null,
    thumbnail: formData.get('thumbnail') as string || null,
    seo_title: formData.get('seo_title') as string || null,
    seo_description: formData.get('seo_description') as string || null,
  }

  const { data, error } = await supabase.from('projects').insert(projectData).select().single()
  if (error) throw error

  revalidatePath('/portfolio')
  revalidatePath('/dashboard/portfolio')
  return { success: true, data }
}

export async function updateProject(id: string, updates: Partial<Project>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data, error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error

  revalidatePath('/portfolio')
  revalidatePath('/dashboard/portfolio')
  return { success: true, data }
}

export async function deleteProject(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase.from('projects').delete().eq('id', id)
  if (error) throw error

  revalidatePath('/portfolio')
  revalidatePath('/dashboard/portfolio')
  return { success: true }
}

export async function addProjectImage(projectId: string, imageUrl: string, caption?: string, isCover = false) {
  const supabase = await createClient()
  const { error } = await supabase.from('project_images').insert({
    project_id: projectId,
    image_url: imageUrl,
    caption,
    is_cover: isCover,
  })
  if (error) throw error
  return { success: true }
}

export async function deleteProjectImage(imageId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('project_images').delete().eq('id', imageId)
  if (error) throw error
  return { success: true }
}
