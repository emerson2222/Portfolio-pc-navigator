'use server'

import { createPublicClient } from '@/lib/supabase/public'
import { requireUser } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import type { Project } from '@/types'

function parseJsonArray<T>(value: FormDataEntryValue | null): T[] {
  if (typeof value !== 'string' || !value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function normalizeStrings(values: unknown[]): string[] {
  return values
    .map(value => typeof value === 'string' ? value.trim() : (value && typeof value === 'object' && 'technology_name' in value ? String((value as { technology_name?: unknown }).technology_name ?? '').trim() : ''))
    .filter(Boolean)
}

function normalizeTags(values: unknown[]): string[] {
  return values
    .map(value => typeof value === 'string' ? value.trim() : (value && typeof value === 'object' && 'tag' in value ? String((value as { tag?: unknown }).tag ?? '').trim() : ''))
    .filter(Boolean)
}

export async function getProjects(ownerId: string, options?: {
  status?: string
  category?: string
  featured?: boolean
  limit?: number
  page?: number
  search?: string
}) {
  const supabase = createPublicClient()
  const { status = 'published', category, featured, limit = 12, page = 1, search } = options ?? {}

  let query = supabase
    .from('projects')
    .select(`*, category:categories(*), images:project_images(*), tags:project_tags(*)`, { count: 'exact' }).eq('owner_id', ownerId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })

  if (status && status !== 'all') query = query.eq('status', status)
  if (category) query = query.eq('categories.slug', category)
  if (featured) query = query.eq('is_featured', true)
  if (search) query = query.ilike('title', `%${search}%`)

  const from = (page - 1) * limit
  query = query.range(from, from + limit - 1)

  const { data, error, count } = await query
  if (error) throw error

  return { data: data ?? [], count: count ?? 0, page, pageSize: limit }
}

export async function getProjectBySlug(ownerId: string, slug: string): Promise<Project | null> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('projects')
    .select(`*, category:categories(*), images:project_images(*), technologies:project_technologies(*), tags:project_tags(*)`).eq('owner_id', ownerId)
    .eq('slug', slug)
    .eq('status', 'published')
    .single()

  if (error) return null
  await supabase.rpc('increment_project_view', { p_project_id: data.id })
  return data
}

export async function getProjectById(id: string): Promise<Project | null> {
  const { supabase, user } = await requireUser()
  const { data, error } = await supabase
    .from('projects')
    .select(`*, category:categories(*), images:project_images(*), technologies:project_technologies(*), tags:project_tags(*)`).eq('owner_id', user.id)
    .eq('id', id)
    .single()

  if (error) return null
  return data
}

export async function getFeaturedProjects(ownerId: string, limit = 6) {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('projects')
    .select(`*, category:categories(*), images:project_images(*)`).eq('owner_id', ownerId)
    .eq('status', 'published')
    .eq('is_featured', true)
    .order('sort_order')
    .limit(limit)
  return data ?? []
}

export async function getRelatedProjects(ownerId: string, projectId: string, categoryId: string | null, limit = 3) {
  const supabase = createPublicClient()
  let query = supabase
    .from('projects')
    .select(`*, category:categories(*), images:project_images(*)`).eq('owner_id', ownerId)
    .eq('status', 'published')
    .neq('id', projectId)
    .limit(limit)

  if (categoryId) query = query.eq('category_id', categoryId)

  const { data } = await query
  return data ?? []
}

async function replaceProjectRelations(projectId: string, technologies: string[], images: Array<{ image_url: string; caption?: string; is_cover?: boolean }>, tags: string[]) {
  const { supabase } = await requireUser()
  const { error: technologyDeleteError } = await supabase.from('project_technologies').delete().eq('project_id', projectId)
  if (technologyDeleteError) throw technologyDeleteError
  const { error: tagDeleteError } = await supabase.from('project_tags').delete().eq('project_id', projectId)
  if (tagDeleteError) throw tagDeleteError
  const { error: imageDeleteError } = await supabase.from('project_images').delete().eq('project_id', projectId)
  if (imageDeleteError) throw imageDeleteError

  if (technologies.length > 0) {
    const { error } = await supabase.from('project_technologies').insert(technologies.map(technology_name => ({ project_id: projectId, technology_name })))
    if (error) throw error
  }
  if (tags.length > 0) {
    const { error } = await supabase.from('project_tags').insert(tags.map(tag => ({ project_id: projectId, tag })))
    if (error) throw error
  }
  if (images.length > 0) {
    const { error } = await supabase.from('project_images').insert(images.map((image, sort_order) => ({
      project_id: projectId,
      image_url: image.image_url,
      caption: image.caption || null,
      is_cover: image.is_cover ?? sort_order === 0,
      sort_order,
    })))
    if (error) throw error
  }
}

export async function createProject(formData: FormData) {
  const { supabase } = await requireUser()
  const technologies = normalizeStrings(parseJsonArray<unknown>(formData.get('technologies')))
  const tags = normalizeTags(parseJsonArray<unknown>(formData.get('tags')))
  const images = parseJsonArray<{ image_url?: unknown; caption?: unknown; is_cover?: unknown }>(formData.get('images'))
    .map(image => ({ image_url: String(image.image_url ?? '').trim(), caption: image.caption ? String(image.caption) : undefined, is_cover: Boolean(image.is_cover) }))
    .filter(image => image.image_url)

  const projectData = {
    title: String(formData.get('title') ?? '').trim(),
    slug: String(formData.get('slug') ?? '').trim(),
    description: String(formData.get('description') ?? '') || null,
    short_description: String(formData.get('short_description') ?? '') || null,
    client: String(formData.get('client') ?? '') || null,
    category_id: String(formData.get('category_id') ?? '') || null,
    location: String(formData.get('location') ?? '') || null,
    completion_date: String(formData.get('completion_date') ?? '') || null,
    price: formData.get('price') ? Number(formData.get('price')) : null,
    currency: String(formData.get('currency') ?? 'USD'),
    status: String(formData.get('status') ?? 'draft'),
    is_featured: formData.get('is_featured') === 'true',
    github_url: String(formData.get('github_url') ?? '') || null,
    live_url: String(formData.get('live_url') ?? '') || null,
    video_url: String(formData.get('video_url') ?? '') || null,
    thumbnail: String(formData.get('thumbnail') ?? '') || null,
    seo_title: String(formData.get('seo_title') ?? '') || null,
    seo_description: String(formData.get('seo_description') ?? '') || null,
  }

  const { data, error } = await supabase.from('projects').insert(projectData).select().single()
  if (error) throw error
  await replaceProjectRelations(data.id, technologies, images, tags)

  revalidatePath('/[username]', 'layout')
  return { success: true, data }
}

export async function updateProject(id: string, updates: Partial<Project> & { images?: Project['images']; technologies?: Project['technologies']; tags?: Project['tags'] }) {
  const { supabase } = await requireUser()
  const { images, technologies, tags, category, ...projectUpdates } = updates
  const { data, error } = await supabase.from('projects').update(projectUpdates).eq('id', id).select().single()
  if (error) throw error

  if (images !== undefined || technologies !== undefined || tags !== undefined) {
    const current = await getProjectById(id)
    await replaceProjectRelations(
      id,
      technologies ? normalizeStrings(technologies) : normalizeStrings(current?.technologies ?? []),
      images ? images.map(image => ({ image_url: image.image_url, caption: image.caption ?? undefined, is_cover: image.is_cover })) : (current?.images ?? []).map(image => ({ image_url: image.image_url, caption: image.caption ?? undefined, is_cover: image.is_cover })),
      tags ? normalizeTags(tags) : normalizeTags(current?.tags ?? []),
    )
  }

  revalidatePath('/[username]', 'layout')
  return { success: true, data }
}

export async function deleteProject(id: string) {
  const { supabase } = await requireUser()
  const { error } = await supabase.from('projects').delete().eq('id', id)
  if (error) throw error

  revalidatePath('/[username]', 'layout')
  return { success: true }
}

export async function addProjectImage(projectId: string, imageUrl: string, caption?: string, isCover = false) {
  const { supabase } = await requireUser()
  const { error } = await supabase.from('project_images').insert({ project_id: projectId, image_url: imageUrl, caption, is_cover: isCover })
  if (error) throw error
  revalidatePath('/[username]', 'layout')
  return { success: true }
}

export async function deleteProjectImage(imageId: string) {
  const { supabase } = await requireUser()
  const { error } = await supabase.from('project_images').delete().eq('id', imageId)
  if (error) throw error
  revalidatePath('/[username]', 'layout')
  return { success: true }
}
