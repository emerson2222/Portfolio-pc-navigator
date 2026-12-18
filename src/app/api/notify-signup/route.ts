import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/service'
import { SITE_URL, sendEmail, text } from '@/lib/email'

export const dynamic = 'force-dynamic'

/** Tells the super admin about a new signup, once per account. */
export async function POST(request: Request) {
  const parsed = z.object({ email: z.string().email().max(254) }).safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 })

  const db = createServiceClient()
  // Claim the notification first, so repeated calls cannot send more than one email.
  const { data: claimed } = await db.from('profiles')
    .update({ admin_notified_at: new Date().toISOString() })
    .eq('email', parsed.data.email).eq('status', 'pending').is('admin_notified_at', null)
    .select('username, full_name, email')
  const person = claimed?.[0]
  if (!person) return NextResponse.json({ ok: true })

  const { data: admins } = await db.from('profiles').select('email, username').eq('role', 'admin').eq('status', 'approved')
  await Promise.all((admins ?? []).map(admin => sendEmail(
    admin.email, `New portfolio request: ${person.username}`, 'New portfolio request',
    `<p><b>${text(person.full_name || person.username)}</b> (${text(person.email)}) asked for the address <b>/${text(person.username)}</b>.</p><p>Open the Users page to approve or reject the request.</p>`,
    { label: 'Review request', href: `${SITE_URL}/${admin.username}/dashboard/users` },
  )))
  return NextResponse.json({ ok: true })
}
