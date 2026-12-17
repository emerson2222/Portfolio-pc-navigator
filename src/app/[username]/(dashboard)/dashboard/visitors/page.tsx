import { requireUser } from '@/lib/auth'
import { formatDate } from '@/lib/utils'

export const metadata = { title: 'Visitors - Admin' }

export default async function VisitorsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { supabase, user } = await requireUser()
  const params = await searchParams
  const page = Number(params.page) || 1
  const limit = 50
  const from = (page - 1) * limit

  const { data: logs, count } = await supabase
    .from('visitor_logs')
    .select('*', { count: 'exact' }).eq('owner_id', user.id)
    .order('created_at', { ascending: false })
    .range(from, from + limit - 1)

  const totalPages = Math.ceil((count ?? 0) / limit)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Visitor Logs</h1>
        <p className="text-gray-500 text-sm mt-1">{count} total visits recorded</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="text-xs text-gray-400 border-b border-gray-100 bg-gray-50">
                {['Page', 'Country', 'Device', 'Browser', 'OS', 'Date'].map(h => (
                  <th key={h} className="text-left px-5 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(logs ?? []).map(log => (
                <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-gray-600 max-w-[160px] truncate">{log.page_path || '/'}</td>
                  <td className="px-5 py-3 text-gray-700">{log.country || '—'}</td>
                  <td className="px-5 py-3 capitalize text-gray-700">{log.device_type || '—'}</td>
                  <td className="px-5 py-3 text-gray-700">{log.browser || '—'}</td>
                  <td className="px-5 py-3 text-gray-700">{log.os || '—'}</td>
                  <td className="px-5 py-3 text-gray-400 text-xs whitespace-nowrap">{formatDate(log.created_at, 'MMM d, HH:mm')}</td>
                </tr>
              ))}
              {(!logs || logs.length === 0) && (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center text-gray-400">
                    <p className="text-4xl mb-3">👁️</p>
                    <p>No visitor logs yet</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex flex-col gap-3 px-5 py-4 border-t border-gray-100 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">
            <p>Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              {page > 1 && <a href={`?page=${page - 1}`} className="min-h-11 inline-flex items-center px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50">Previous</a>}
              {page < totalPages && <a href={`?page=${page + 1}`} className="min-h-11 inline-flex items-center px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50">Next</a>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
