'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function uploadFile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const file = formData.get('file') as File
  const folder = (formData.get('folder') as string) || 'uploads'
  const altText = formData.get('alt_text') as string

  if (!file) throw new Error('No file provided')

  const ext = file.name.split('.').pop()
  const name = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

  const { data, error } = await supabase.storage.from('media').upload(name, file, {
    contentType: file.type,
    upsert: false,
  })

  if (error) throw error

  const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(data.path)

  // Save to media_library table
  await supabase.from('media_library').insert({
    name: file.name,
    original_name: file.name,
    file_url: publicUrl,
    file_type: file.type.split('/')[0],
    file_size: file.size,
    mime_type: file.type,
    folder,
    alt_text: altText,
    uploaded_by: user.id,
  })

  revalidatePath('/dashboard/media')
  return { success: true, url: publicUrl, path: data.path }
}

export async function deleteFile(id: string, path: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // Extract storage path from URL
  const storagePath = path.split('/media/')[1]
  if (storagePath) {
    await supabase.storage.from('media').remove([storagePath])
  }

  await supabase.from('media_library').delete().eq('id', id)
  revalidatePath('/dashboard/media')
  return { success: true }
}

export async function getMediaFiles(options?: { folder?: string; type?: string; search?: string; page?: number; limit?: number }) {
  const supabase = await createClient()
  const { folder, type, search, page = 1, limit = 30 } = options ?? {}

  let query = supabase
    .from('media_library')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })

  if (folder) query = query.eq('folder', folder)
  if (type) query = query.eq('file_type', type)
  if (search) query = query.ilike('name', `%${search}%`)

  const from = (page - 1) * limit
  query = query.range(from, from + limit - 1)

  const { data, count, error } = await query
  if (error) throw error
  return { data: data ?? [], count: count ?? 0 }
}
