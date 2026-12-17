import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireSuperAdmin } from '@/lib/auth'
import { formatDate } from '@/lib/utils'
import { setAccountStatus } from './actions'

export const metadata = { title: 'Users - Admin' }

const BADGES: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700',
  approved: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
  suspended: 'bg-gray-100 text-gray-600',
}

const ACTIONS: Record<string, { status: string; label: string; primary?: boolean }[]> = {
  pending: [{ status: 'approved', label: 'Approve', primary: true }, { status: 'rejected', label: 'Reject' }],
  approved: [{ status: 'suspended', label: 'Suspend' }],
  rejected: [{ status: 'approved', label: 'Approve', primary: true }],
  suspended: [{ status: 'approved', label: 'Restore', primary: true }],
}

export default async function UsersPage() {
  const session = await requireSuperAdmin().catch(() => null)
  if (!session) notFound()
  const { supabase, user } = session
  const { data: accounts, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, username, status, created_at')
    .order('created_at', { ascending: false })
  if (error) throw error

  const waiting = accounts.filter(account => account.status === 'pending').length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Users</h1>
        <p className="text-gray-500 text-sm mt-1">{accounts.length} accounts · {waiting} waiting for approval</p>
      </div>

      <ul className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
        {accounts.map(account => (
          <li key={account.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 text-sm truncate">{account.full_name || account.username}</p>
              <p className="text-xs text-gray-500 truncate">{account.email} · joined {formatDate(account.created_at, 'MMM d, yyyy')}</p>
              {account.status === 'approved'
                ? <Link href={`/${account.username}`} target="_blank" className="text-xs text-blue-600 hover:underline">/{account.username}</Link>
                : <p className="text-xs text-gray-400">/{account.username}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${BADGES[account.status]}`}>{account.status}</span>
              {account.id !== user.id && ACTIONS[account.status]?.map(action => (
                <form key={action.status} action={setAccountStatus}>
                  <input type="hidden" name="id" value={account.id} />
                  <input type="hidden" name="status" value={action.status} />
                  <button className={action.primary
                    ? 'min-h-11 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold'
                    : 'min-h-11 px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50'}>
                    {action.label}
                  </button>
                </form>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
