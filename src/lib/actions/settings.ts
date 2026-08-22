'use server'

import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import type { Setting } from '@/types'

export async function getSettings(): Promise<Record<string, any>> {
  const supabase = await createClient()
  const { data } = await supabase.from('settings').select('*')
  if (!data) return {}
  return data.reduce((acc: Record<string, any>, s: Setting) => {
    acc[s.key] = s.value
    return acc
  }, {})
}

export async function getSetting(key: string): Promise<any> {
  const supabase = await createClient()
  const { data } = await supabase.from('settings').select('value').eq('key', key).single()
  return data?.value ?? null
}

export async function updateSetting(key: string, value: any) {
  const { supabase } = await requireAdmin()
  const { error } = await supabase
    .from('settings')
    .upsert({ key, value }, { onConflict: 'key' })
  if (error) throw error
  return { success: true }
}

export async function updateSettings(updates: Record<string, any>) {
  const { supabase } = await requireAdmin()
  const rows = Object.entries(updates).map(([key, value]) => ({ key, value }))
  const { error } = await supabase
    .from('settings')
    .upsert(rows, { onConflict: 'key' })
  if (error) throw error
  return { success: true }
}

export async function getNavigation() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('navigation')
    .select('*')
    .eq('is_active', true)
    .order('sort_order')
  return data ?? []
}

export async function getFooterLinks() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('footer_links')
    .select('*')
    .eq('is_active', true)
    .order('sort_order')
  return data ?? []
}

export async function getSocialLinks() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('social_links')
    .select('*')
    .eq('is_active', true)
    .order('sort_order')
  return data ?? []
}

export async function getStatistics() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('statistics')
    .select('*')
    .eq('is_active', true)
    .order('sort_order')
  return data ?? []
}
