'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireUser } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/service'
import { USERNAME_PATTERN } from '@/lib/portfolio/paths'

/** Changes the signed-in user's own address (/username). The old address stops working. */
export async function changeUsername(input: string) {
  const { user, profile } = await requireUser()
  const username = z.string().trim().toLowerCase().regex(USERNAME_PATTERN, 'Use 3 to 30 letters, numbers, - or _').parse(input)
  if (username === profile.username) return { username }

  const db = createServiceClient()
  const { data: available, error: lookupError } = await db.rpc('username_available', { u: username })
  if (lookupError) throw new Error('Could not check that username')
  if (!available) throw new Error('This username is taken or reserved')

  const { error } = await db.from('profiles').update({ username }).eq('id', user.id)
  if (error) throw new Error('Could not change the username')
  revalidatePath('/[username]', 'layout')
  return { username }
}

/** Permanently deletes the signed-in account and everything it owns. */
export async function deleteOwnAccount(confirmUsername: string) {
  const { user, profile } = await requireUser()
  if (profile.role === 'admin') throw new Error('The super admin account cannot be deleted here')
  if (confirmUsername.trim().toLowerCase() !== profile.username) throw new Error('Type your username to confirm')
  const { error } = await createServiceClient().auth.admin.deleteUser(user.id)
  if (error) throw new Error('Could not delete the account')
  revalidatePath('/[username]', 'layout')
  return { ok: true }
}
