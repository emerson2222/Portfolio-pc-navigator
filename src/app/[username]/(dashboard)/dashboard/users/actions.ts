'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireSuperAdmin } from '@/lib/auth'

const input = z.object({ id: z.string().uuid(), status: z.enum(['approved', 'rejected', 'suspended']) })

export async function setAccountStatus(formData: FormData) {
  const { supabase, user } = await requireSuperAdmin()
  const { id, status } = input.parse({ id: formData.get('id'), status: formData.get('status') })
  if (id === user.id) throw new Error('You cannot change your own status')
  const { error } = await supabase.from('profiles').update({ status }).eq('id', id)
  if (error) throw error
  revalidatePath('/[username]', 'layout')
}
