import { requireUser } from '@/lib/auth'
import { getSettings } from '@/lib/actions/settings'
import SettingsContent from '@/components/dashboard/SettingsContent'
import ShareCard from '@/components/dashboard/ShareCard'
import AccountSettings from '@/components/dashboard/AccountSettings'

export const metadata = { title: 'Settings - Admin' }

export default async function SettingsPage() {
  const { user, profile } = await requireUser()
  const settings = await getSettings(user.id)
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your website settings and configuration.</p>
      </div>
      <ShareCard username={profile.username} />
      <SettingsContent settings={settings} />
      <div>
        <h2 className="font-display text-xl font-bold text-gray-900 mb-3">Account</h2>
        <AccountSettings username={profile.username} email={user.email ?? profile.email} isSuperAdmin={profile.role === 'admin'} />
      </div>
    </div>
  )
}
