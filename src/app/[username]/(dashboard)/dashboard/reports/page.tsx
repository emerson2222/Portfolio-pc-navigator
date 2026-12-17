import Link from '@/components/shared/PortfolioLink'
import { Download, FileText, Eye, Users, MessageSquare, FolderOpen } from 'lucide-react'
import { getDashboardStats } from '@/lib/actions/index'
import RouteLoadingLink from '@/components/shared/RouteLoadingLink'

export const metadata = { title: 'Reports - Admin' }

export default async function ReportsPage() {
  const stats = await getDashboardStats()
  const cards = [
    { label: 'Published projects', value: stats.totalProjects, icon: FolderOpen, color: 'bg-blue-50 text-blue-600' },
    { label: 'Content views', value: stats.totalViews, icon: Eye, color: 'bg-amber-50 text-amber-600' },
    { label: 'Unique clients', value: stats.totalClients, icon: Users, color: 'bg-purple-50 text-purple-600' },
    { label: 'Messages received', value: stats.totalMessages, icon: MessageSquare, color: 'bg-rose-50 text-rose-600' },
  ]

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><h1 className="font-display text-2xl font-bold text-gray-900">Reports</h1><p className="text-gray-500 text-sm mt-1">A current snapshot of your portfolio content and visitor activity.</p></div><RouteLoadingLink href="/dashboard/analytics" ariaLabel="Open analytics" className="inline-flex min-h-11 items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600"><FileText className="w-4 h-4" />Open analytics</RouteLoadingLink></div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
{cards.map(card => { const Icon = card.icon; return <div key={card.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"><div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center mb-3`}><Icon className="w-5 h-5" /></div><p className="text-2xl font-bold text-gray-900">{card.value.toLocaleString()}</p><p className="text-xs text-gray-500 mt-1">{card.label}</p></div> })}</div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6"><section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"><div className="flex items-center justify-between mb-5"><div><h2 className="font-semibold text-gray-900">Visitors, last 7 days</h2><p className="text-xs text-gray-400 mt-1">Recorded page visits, not estimated traffic.</p></div><Download className="w-4 h-4 text-gray-300" /></div><div className="space-y-3">{stats.visitorData.map(item => <div key={item.date} className="flex items-center gap-3"><span className="w-14 text-xs text-gray-500">{item.date}</span><div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden"><div className="h-full rounded-full bg-blue-500" style={{ width: `${Math.min(100, (item.visitors / Math.max(1, ...stats.visitorData.map(day => day.visitors))) * 100)}%` }} /></div><span className="w-10 text-right text-xs font-semibold text-gray-700">{item.visitors}</span></div>)}</div></section><section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"><h2 className="font-semibold text-gray-900 mb-5">Visitor countries, last 30 days</h2>{stats.countryData.length ? <div className="space-y-4">{stats.countryData.map(item => <div key={item.name} className="flex items-center gap-3"><span className="w-32 truncate text-sm text-gray-600">{item.name}</span><div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${item.value}%`, backgroundColor: item.color }} /></div><span className="w-10 text-right text-xs font-semibold text-gray-700">{item.value}%</span></div>)}</div> : <p className="text-sm text-gray-400 py-8 text-center">No visitor data recorded yet.</p>}</section></div>
    </div>
  )
}
