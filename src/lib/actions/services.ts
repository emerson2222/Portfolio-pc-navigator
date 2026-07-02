'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Service } from '@/types'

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

  await supabase.from('services').update({ view_count: (data.view_count || 0) + 1 }).eq('id', data.id)
  return data
}

export async function getAllServicesAdmin() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('services')
    .select(`*, category:categories(*), features:service_features(*)`)
    .order('sort_order')
  if (error) throw error
  return data ?? []
}

export async function createService(serviceData: Partial<Service>, features: string[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data, error } = await supabase.from('services').insert(serviceData).select().single()
  if (error) throw error

  if (features.length > 0) {
    const featureRows = features.map((f, i) => ({ service_id: data.id, feature: f, sort_order: i }))
    await supabase.from('service_features').insert(featureRows)
  }

  revalidatePath('/services')
  revalidatePath('/dashboard/services')
  return { success: true, data }
}

export async function updateService(id: string, updates: Partial<Service>, features?: string[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data, error } = await supabase.from('services').update(updates).eq('id', id).select().single()
  if (error) throw error

  if (features) {
    await supabase.from('service_features').delete().eq('service_id', id)
    if (features.length > 0) {
      const featureRows = features.map((f, i) => ({ service_id: id, feature: f, sort_order: i }))
      await supabase.from('service_features').insert(featureRows)
    }
  }

  revalidatePath('/services')
  revalidatePath('/dashboard/services')
  return { success: true, data }
}

export async function deleteService(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase.from('services').delete().eq('id', id)
  if (error) throw error

  revalidatePath('/services')
  revalidatePath('/dashboard/services')
  return { success: true }
}
