'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireSuperAdmin } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/service'
import { sendEmail, statusEmail } from '@/lib/email'

const input = z.object({ id: z.string().uuid(), status: z.enum(['approved', 'rejected', 'suspended']) })

export async function setAccountStatus(formData: FormData) {
  const { supabase, user } = await requireSuperAdmin()
  const { id, status } = input.parse({ id: formData.get('id'), status: formData.get('status') })
  if (id === user.id) throw new Error('You cannot change your own status')
  const { error } = await supabase.from('profiles').update({ status }).eq('id', id)
  if (error) throw error
  revalidatePath('/[username]', 'layout')

  // tell the person; a failed email never undoes the decision
  const { data: person } = await createServiceClient().from('profiles').select('email, username').eq('id', id).single()
  if (person) {
    const mail = statusEmail(person.username, status)
    await sendEmail(person.email, mail.subject, mail.title, mail.body, mail.button)
  }
}
