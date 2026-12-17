'use server'

import { createPublicClient } from '@/lib/supabase/public'
import { requireUser } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import type { Setting } from '@/types'

export async function getSettings(ownerId: string): Promise<Record<string, any>> {
  const supabase = createPublicClient()
  const { data } = await supabase.from('settings').select('*').eq('owner_id', ownerId)
  if (!data) return {}
  return data.reduce((acc: Record<string, any>, s: Setting) => {
    acc[s.key] = s.value
    return acc
  }, {})
}

export async function getSetting(ownerId: string, key: string): Promise<any> {
  const supabase = createPublicClient()
  const { data } = await supabase.from('settings').select('value').eq('owner_id', ownerId).eq('key', key).single()
  return data?.value ?? null
}

export async function updateSetting(key: string, value: any) {
  const { supabase, user } = await requireUser()
  const { error } = await supabase
    .from('settings')
    .upsert({ key, value, owner_id: user.id }, { onConflict: 'owner_id,key' })
  if (error) throw error
  revalidatePath('/[username]', 'layout')
  return { success: true }
}

export async function updateSettings(updates: Record<string, any>) {
  const { supabase, user } = await requireUser()
  const rows = Object.entries(updates).map(([key, value]) => ({ key, value, owner_id: user.id }))
  const { error } = await supabase
    .from('settings')
    .upsert(rows, { onConflict: 'owner_id,key' })
  if (error) throw error
  revalidatePath('/[username]', 'layout')
  return { success: true }
}

export async function getNavigation(ownerId: string) {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('navigation')
    .select('*').eq('owner_id', ownerId)
    .eq('is_active', true)
    .order('sort_order')
  return data ?? []
}

export async function getFooterLinks(ownerId: string) {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('footer_links')
    .select('*').eq('owner_id', ownerId)
    .eq('is_active', true)
    .order('sort_order')
  return data ?? []
}

export async function getSocialLinks(ownerId: string) {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('social_links')
    .select('*').eq('owner_id', ownerId)
    .eq('is_active', true)
    .order('sort_order')
  return data ?? []
}

export async function getStatistics(ownerId: string) {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('statistics')
    .select('*').eq('owner_id', ownerId)
    .eq('is_active', true)
    .order('sort_order')
  return data ?? []
}
