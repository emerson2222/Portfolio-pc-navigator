'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Save, Camera, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { getInitials } from '@/lib/utils'
import type { Profile } from '@/types'

interface ProfileContentProps { profile: Profile | null }

export default function ProfileContent({ profile }: ProfileContentProps) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [changingPwd, setChangingPwd] = useState(false)

  const { register, handleSubmit } = useForm({
    defaultValues: {
      full_name: profile?.full_name ?? '',
      bio: profile?.bio ?? '',
      phone: profile?.phone ?? '',
      website: profile?.website ?? '',
      avatar_url: profile?.avatar_url ?? '',
    }
  })

  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd } = useForm<{ password: string; confirm: string }>()

  const onSubmit = async (data: any) => {
    setSaving(true)
    const supabase = createClient()
    try {
      const { error } = await supabase.from('profiles').update(data).eq('id', profile!.id)
      if (error) throw error
      toast.success('Profile updated!')
      router.refresh()
    } catch (e: any) { toast.error(e.message) }
    finally { setSaving(false) }
  }

  const changePassword = async (data: { password: string; confirm: string }) => {
    if (data.password !== data.confirm) { toast.error('Passwords do not match'); return }
    if (data.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setChangingPwd(true)
    const supabase = createClient()
    try {
      const { error } = await supabase.auth.updateUser({ password: data.password })
      if (error) throw error
      toast.success('Password updated!')
      resetPwd()
    } catch (e: any) { toast.error(e.message) }
    finally { setChangingPwd(false) }
  }

  return (
    <div className="space-y-6">
      {/* Profile form */}
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
        <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Personal Information</h3>

        {/* Avatar */}
        <div className="flex items-center gap-5">
          <div className="relative">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-20 h-20 rounded-2xl object-cover border border-gray-100" />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                {getInitials(profile?.full_name || profile?.email || 'A')}
              </div>
            )}
            <button type="button" onClick={() => document.getElementById('avatar-url')?.focus()} aria-label="Edit avatar URL" className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 active:scale-95 transition-all shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30">
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <p className="font-semibold text-gray-900">{profile?.full_name || 'Admin User'}</p>
            <p className="text-sm text-gray-500">{profile?.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 bg-blue-50 text-blue-600 text-xs font-medium rounded-full capitalize">{profile?.role}</span>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">Avatar URL</label>
          <input id="avatar-url" {...register('avatar_url')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300" placeholder="https://..." />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">Full Name</label>
          <input {...register('full_name')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300" />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">Bio</label>
          <textarea {...register('bio')} rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 resize-none" placeholder="Tell visitors about yourself..." />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Phone</label>
            <input {...register('phone')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Website</label>
            <input {...register('website')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" />
          </div>
        </div>

        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-md hover:shadow-lg active:scale-[0.98] transition-all disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving profile...' : 'Save Profile'}
        </button>
      </form>

      {/* Password change */}
      <form onSubmit={handlePwd(changePassword)} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
        <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Change Password</h3>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">New Password</label>
          <input {...regPwd('password', { minLength: 6 })} type="password" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300" placeholder="At least 6 characters" />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">Confirm Password</label>
          <input {...regPwd('confirm')} type="password" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300" />
        </div>
        <button type="submit" disabled={changingPwd} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-900 text-white font-semibold hover:bg-gray-800 active:scale-[0.98] transition-all disabled:opacity-60">
          {changingPwd && <Loader2 className="w-4 h-4 animate-spin" />}
          {changingPwd ? 'Updating password...' : 'Update Password'}
        </button>
      </form>
    </div>
  )
}
