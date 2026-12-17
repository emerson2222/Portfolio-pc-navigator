import { createClient } from '@/lib/supabase/server'
import ProfileContent from '@/components/dashboard/ProfileContent'

export const metadata = { title: 'Profile - Admin' }

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user!.id).single()

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your personal information and account settings.</p>
      </div>
      <ProfileContent profile={profile} />
    </div>
  )
}
