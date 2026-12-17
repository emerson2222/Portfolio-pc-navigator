'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import AuthShell, { AUTH_BUTTON, AUTH_INPUT } from '@/components/shared/AuthShell'
import { createClient } from '@/lib/supabase/client'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setLoading(true)
    const { error } = await createClient().auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/reset-password` })
    setLoading(false)
    if (error) { toast.error(error.message); return }
    setSent(true)
  }

  return (
    <AuthShell subtitle="Reset your password" footer={<Link href="/auth/login" className="text-blue-600 hover:underline">Back to sign in</Link>}>
      {sent ? (
        <p className="text-sm text-center text-gray-600">If an account exists for {email}, we have sent it a reset link. Check your spam folder too.</p>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <label className="block">
            <span className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</span>
            <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className={AUTH_INPUT} />
          </label>
          <button type="submit" disabled={loading} className={AUTH_BUTTON}>{loading ? 'Sending...' : 'Send reset link'}</button>
        </form>
      )}
    </AuthShell>
  )
}
