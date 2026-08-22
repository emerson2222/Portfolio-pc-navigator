'use server'

import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import type { Service } from '@/types'

type ServiceData = Partial<Service>

export async function getServices(options?: { featured?: boolean; limit?: number; category?: string }) {
  const supabase = await createClient()
  const { featured, limit, category } = options ?? {}

  let query = supabase
    .from('services')
    .select(`*, category:categories(*), features:service_features(*), gallery:service_gallery(*)`)
    .eq('is_published', true)
    .order('sort_order')

  if (featured) query = query.eq('is_featured', true)
  if (category) query = query.eq('categories.slug', category)
  if (limit) query = query.limit(limit)

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('services')
    .select(`*, category:categories(*), features:service_features(*), gallery:service_gallery(*)`)
    .eq('slug', slug)
    .eq('is_published', true)
    .single()

  if (error) return null
  await supabase.rpc('increment_service_view', { p_service_id: data.id })
  return data
}

export async function getServiceById(id: string): Promise<Service | null> {
  const { supabase } = await requireAdmin()
  const { data, error } = await supabase
    .from('services')
    .select(`*, category:categories(*), features:service_features(*), gallery:service_gallery(*)`)
    .eq('id', id)
    .single()

  if (error) return null
  return data
}

export async function getAllServicesAdmin() {
  const { supabase } = await requireAdmin()
  const { data, error } = await supabase
    .from('services')
    .select(`*, category:categories(*), features:service_features(*), gallery:service_gallery(*)`)
    .order('sort_order')
  if (error) throw error
  return data ?? []
}

export async function createService(serviceData: ServiceData, features: string[], galleryUrls: string[] = []) {
  const { supabase } = await requireAdmin()
  const { features: _features, gallery: _gallery, category: _category, ...serviceRow } = serviceData
  const { data, error } = await supabase.from('services').insert(serviceRow).select().single()
  if (error) throw error

  if (features.length > 0) {
    const { error: featureError } = await supabase.from('service_features').insert(
      features.map((feature, sort_order) => ({ service_id: data.id, feature, sort_order }))
    )
    if (featureError) throw featureError
  }

  if (galleryUrls.length > 0) {
    const { error: galleryError } = await supabase.from('service_gallery').insert(
      galleryUrls.map((image_url, sort_order) => ({ service_id: data.id, image_url, sort_order }))
    )
    if (galleryError) throw galleryError
  }

  revalidatePath('/services')
  revalidatePath('/dashboard/services')
  return { success: true, data }
}

export async function updateService(id: string, updates: ServiceData, features?: string[], galleryUrls?: string[]) {
  const { supabase } = await requireAdmin()
  const { features: _features, gallery: _gallery, category: _category, ...serviceRow } = updates
  const { data, error } = await supabase.from('services').update(serviceRow).eq('id', id).select().single()
  if (error) throw error

  if (features !== undefined) {
    const { error: deleteError } = await supabase.from('service_features').delete().eq('service_id', id)
    if (deleteError) throw deleteError
    if (features.length > 0) {
      const { error: featureError } = await supabase.from('service_features').insert(
        features.map((feature, sort_order) => ({ service_id: id, feature, sort_order }))
      )
      if (featureError) throw featureError
    }
  }

  if (galleryUrls !== undefined) {
    const { error: deleteError } = await supabase.from('service_gallery').delete().eq('service_id', id)
    if (deleteError) throw deleteError
    if (galleryUrls.length > 0) {
      const { error: galleryError } = await supabase.from('service_gallery').insert(
        galleryUrls.map((image_url, sort_order) => ({ service_id: id, image_url, sort_order }))
      )
      if (galleryError) throw galleryError
    }
  }

  revalidatePath('/services')
  revalidatePath(`/services/${data.slug}`)
  revalidatePath('/dashboard/services')
  return { success: true, data }
}

export async function deleteService(id: string) {
  const { supabase } = await requireAdmin()
  const { error } = await supabase.from('services').delete().eq('id', id)
  if (error) throw error

  revalidatePath('/services')
  revalidatePath('/dashboard/services')
  return { success: true }
}
