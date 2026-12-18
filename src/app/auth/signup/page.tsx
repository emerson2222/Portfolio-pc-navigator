'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { UserPlus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { USERNAME_PATTERN } from '@/lib/portfolio/paths'

const schema = z.object({
  full_name: z.string().trim().min(2, 'Enter your name').max(80),
  username: z.string().trim().toLowerCase().regex(USERNAME_PATTERN, '3 to 30 characters: letters, numbers, - or _'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export default function SignUpPage() {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { register, handleSubmit, setError, formState: { errors } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) })

  const onSubmit = async ({ full_name, username, email, password }: z.infer<typeof schema>) => {
    setLoading(true)
    try {
      const supabase = createClient()
      const { data: available, error: lookupError } = await supabase.rpc('username_available', { u: username })
      if (lookupError) throw lookupError
      if (!available) {
        setError('username', { message: 'This username is taken or reserved' })
        return
      }
      const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name, username } } })
      if (error) throw error
      // tell the super admin (fire and forget)
      fetch('/api/notify-signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }).catch(() => {})
      router.push('/auth/pending')
    } catch (err: any) {
      toast.error(err.message || 'Sign up failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-white items-center justify-center shadow-xl mb-4 ring-1 ring-slate-200">
            <Image src="/brand/pc-navigator-mark.svg" alt="PC Navigator" width={50} height={50} priority />
          </div>
          <h1 className="font-display text-2xl font-bold text-gray-900">PC Navigator</h1>
          <p className="text-gray-500 text-sm mt-1">Create your portfolio</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 mb-1.5">Full name</label>
              <input id="full_name" {...register('full_name')} type="text" autoComplete="name" placeholder="Aline Uwase" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all" />
              {errors.full_name && <p className="text-red-500 text-xs mt-1">{errors.full_name?.message}</p>}
            </div>
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1.5">Username (your page address)</label>
              <input id="username" {...register('username')} type="text" autoComplete="username" placeholder="aline" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all" />
              {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username?.message}</p>}
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
              <input id="email" {...register('email')} type="email" autoComplete="email" placeholder="you@example.com" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email?.message}</p>}
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <input id="password" {...register('password')} type="password" autoComplete="new-password" placeholder="At least 8 characters" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all" />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password?.message}</p>}
            </div>
            <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0">
              <UserPlus className="w-4 h-4" />
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account? <Link href="/auth/login" className="text-blue-600 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
