'use server'

import { requireAdmin } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function createGalleryImage(input: {
  image_url: string
  title?: string
  description?: string
  album_id?: string | null
  is_featured?: boolean
}) {
  const { supabase } = await requireAdmin()
  const { data, error } = await supabase.from('gallery_images').insert({
    image_url: input.image_url,
    title: input.title || null,
    description: input.description || null,
    album_id: input.album_id || null,
    is_featured: input.is_featured ?? false,
    is_active: true,
  }).select().single()

  if (error) throw error
  revalidatePath('/gallery')
  revalidatePath('/dashboard/gallery')
  return { success: true, data }
}

export async function updateGalleryImage(id: string, input: Partial<{
  title: string | null
  description: string | null
  album_id: string | null
  is_featured: boolean
  is_active: boolean
}>) {
  const { supabase } = await requireAdmin()
  const { data, error } = await supabase.from('gallery_images').update(input).eq('id', id).select().single()
  if (error) throw error
  revalidatePath('/gallery')
  revalidatePath('/dashboard/gallery')
  return { success: true, data }
}

export async function deleteGalleryImage(id: string) {
  const { supabase } = await requireAdmin()
  const { error } = await supabase.from('gallery_images').delete().eq('id', id)
  if (error) throw error
  revalidatePath('/gallery')
  revalidatePath('/dashboard/gallery')
  return { success: true }
}
