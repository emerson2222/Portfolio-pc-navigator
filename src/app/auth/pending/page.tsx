'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function PendingPage() {
  const router = useRouter()
  const signOut = async () => {
    await createClient().auth.signOut()
    router.push('/auth/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-white items-center justify-center shadow-xl mb-4 ring-1 ring-slate-200">
            <Image src="/brand/pc-navigator-mark.svg" alt="PC Navigator" width={50} height={50} priority />
          </div>
          <h1 className="font-display text-2xl font-bold text-gray-900">PC Navigator</h1>
          <p className="text-gray-500 text-sm mt-1">Account created</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
          <div className="space-y-4 text-center">
            <h2 className="font-semibold text-gray-900">Waiting for approval</h2>
            <p className="text-sm text-gray-500">Your portfolio goes live once the administrator approves your account. If you received a confirmation email, open its link first.</p>
            <button type="button" onClick={signOut} className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0">Sign out</button>
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          <Link href="/auth/login" className="text-blue-600 hover:underline">Back to sign in</Link>
        </p>
      </div>
    </div>
  )
}
