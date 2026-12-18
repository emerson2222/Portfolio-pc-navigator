'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Loader2, ShieldAlert } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { changeUsername, deleteOwnAccount } from '@/lib/actions/account'

const field = 'w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-500/20'
const button = 'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60'

function Block({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="py-5 first:pt-0 last:pb-0">
      <h3 className="font-medium text-gray-900">{title}</h3>
      {hint && <p className="text-sm text-gray-500 mt-0.5 mb-3">{hint}</p>}
      {children}
    </div>
  )
}

export default function AccountSettings({ username, email, isSuperAdmin }: { username: string; email: string; isSuperAdmin: boolean }) {
  const [busy, setBusy] = useState<string | null>(null)
  const [newUsername, setNewUsername] = useState(username)
  const [newEmail, setNewEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')

  const run = async (name: string, task: () => Promise<void>) => {
    setBusy(name)
    try { await task() } catch (err: any) { toast.error(err?.message || 'Something went wrong') } finally { setBusy(null) }
  }

  const saveUsername = () => run('username', async () => {
    const { username: saved } = await changeUsername(newUsername)
    toast.success('Username changed')
    window.location.assign(`/${saved}/dashboard/settings`)
  })

  const saveEmail = () => run('email', async () => {
    const { error } = await createClient().auth.updateUser({ email: newEmail.trim() })
    if (error) throw error
    toast.success('Check both inboxes to confirm the new email address')
    setNewEmail('')
  })

  const savePassword = () => run('password', async () => {
    if (password.length < 8) throw new Error('Password must be at least 8 characters')
    const { error } = await createClient().auth.updateUser({ password })
    if (error) throw error
    toast.success('Password changed')
    setPassword('')
  })

  const deleteAccount = () => run('delete', async () => {
    if (!window.confirm('This permanently deletes your portfolio and all its content. Continue?')) return
    await deleteOwnAccount(confirm)
    await createClient().auth.signOut()
    window.location.assign('/')
  })

  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 divide-y divide-gray-100">
      <Block title="Username" hint={`Your portfolio address is /${username}. If you change it, the old address stops working and links you shared will break.`}>
        <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
          <input value={newUsername} onChange={e => setNewUsername(e.target.value)} aria-label="Username" className={field} />
          <button type="button" className={button} disabled={busy !== null || newUsername.trim().toLowerCase() === username} onClick={saveUsername}>{busy === 'username' && <Loader2 className="w-4 h-4 animate-spin" />}Change</button>
        </div>
      </Block>
      <Block title="Email" hint={`Current email: ${email}. We send a confirmation link before it changes.`}>
        <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
          <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="New email address" aria-label="New email" className={field} />
          <button type="button" className={button} disabled={busy !== null || !newEmail.includes('@')} onClick={saveEmail}>{busy === 'email' && <Loader2 className="w-4 h-4 animate-spin" />}Change</button>
        </div>
      </Block>
      <Block title="Password" hint="Use at least 8 characters.">
        <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
          <input type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="New password" aria-label="New password" className={field} />
          <button type="button" className={button} disabled={busy !== null || !password} onClick={savePassword}>{busy === 'password' && <Loader2 className="w-4 h-4 animate-spin" />}Change</button>
        </div>
      </Block>
      {!isSuperAdmin && (
        <Block title="Delete account" hint="Permanently removes your account, portfolio and everything in it. This cannot be undone.">
          <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
            <input value={confirm} onChange={e => setConfirm(e.target.value)} placeholder={`Type "${username}" to confirm`} aria-label="Confirm username" className={field} />
            <button type="button" disabled={busy !== null || confirm.trim().toLowerCase() !== username} onClick={deleteAccount} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-60">
              {busy === 'delete' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldAlert className="w-4 h-4" />}Delete
            </button>
          </div>
        </Block>
      )}
    </section>
  )
}
