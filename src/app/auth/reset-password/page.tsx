'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import AuthShell, { AUTH_BUTTON, AUTH_INPUT } from '@/components/shared/AuthShell'
import { createClient } from '@/lib/supabase/client'

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (password !== repeat) { toast.error('The passwords do not match'); return }
    setLoading(true)
    const { error } = await createClient().auth.updateUser({ password })
    setLoading(false)
    if (error) {
      toast.error(error.name === 'AuthSessionMissingError' ? 'This link has expired. Request a new one.' : error.message)
      return
    }
    toast.success('Password changed')
    router.push('/auth/login')
  }

  return (
    <AuthShell subtitle="Choose a new password" footer={<Link href="/auth/forgot-password" className="text-blue-600 hover:underline">Request a new link</Link>}>
      <form onSubmit={submit} className="space-y-5">
        {([['New password', password, setPassword], ['Repeat new password', repeat, setRepeat]] as const).map(([label, value, set]) => (
          <label key={label} className="block">
            <span className="block text-sm font-medium text-gray-700 mb-1.5">{label}</span>
            <input type="password" required minLength={8} autoComplete="new-password" value={value} onChange={e => set(e.target.value)} className={AUTH_INPUT} />
          </label>
        ))}
        <button type="submit" disabled={loading} className={AUTH_BUTTON}>{loading ? 'Saving...' : 'Save new password'}</button>
      </form>
    </AuthShell>
  )
}
