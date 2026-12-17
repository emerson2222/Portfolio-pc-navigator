import { createClient } from '@/lib/supabase/server'

/** The signed-in, admitted account. */
export async function requireUser() {
  const supabase = await createClient()
  const { data: { user }, error: userError } = await supabase.auth.getUser()

  if (userError || !user) {
    throw new Error('Unauthorized')
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (profileError || profile?.status !== 'approved') {
    throw new Error('Forbidden')
  }

  return { supabase, user, profile }
}

export async function requireSuperAdmin() {
  const session = await requireUser()
  if (session.profile.role !== 'admin') throw new Error('Forbidden')
  return session
}
