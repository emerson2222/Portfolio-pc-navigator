'use client'

import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import { TrendingUp, Eye, MessageSquare, FolderOpen, Briefcase } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface AnalyticsContentProps {
  projects: any[]
  services: any[]
  messages: any[]
  visitors: any[]
  activities: any[]
}

// Build last-30-days chart data
function buildDailyData(items: any[], dateField: string) {
  const data: Record<string, number> = {}
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    data[d.toISOString().slice(0, 10)] = 0
  }
  items.forEach(item => {
    const key = item[dateField]?.slice(0, 10)
    if (key && key in data) data[key]++
  })
  return Object.entries(data).map(([date, count]) => ({
    date: formatDate(date, 'MMM d'),
    count,
  }))
}

export default function AnalyticsContent({ projects, services, messages, visitors, activities }: AnalyticsContentProps) {
  const visitorsByDay = buildDailyData(visitors, 'created_at')
  const messagesByDay = buildDailyData(messages, 'created_at')

  const deviceData = visitors.reduce((acc: Record<string, number>, v) => {
    const d = v.device_type || 'Unknown'
    acc[d] = (acc[d] || 0) + 1
    return acc
  }, {})
  const deviceChartData = Object.entries(deviceData).map(([name, value]) => ({ name, value }))

  const countryData = visitors.reduce((acc: Record<string, number>, v) => {
    const c = v.country || 'Unknown'
    acc[c] = (acc[c] || 0) + 1
    return acc
  }, {})
  const topCountries = Object.entries(countryData)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([name, value]) => ({ name, value }))

  const topPages = visitors.reduce((acc: Record<string, number>, v) => {
    const p = v.page_path || '/'
    acc[p] = (acc[p] || 0) + 1
    return acc
  }, {})
  const topPagesList = Object.entries(topPages)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)

  const totalViews = projects.reduce((sum, p) => sum + (p.view_count || 0), 0)
  const publishedProjects = projects.filter(p => p.status === 'published').length
  const unreadMessages = messages.filter(m => m.status === 'unread').length
  const publishedServices = services.filter(s => s.is_published).length

  const COLORS = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626', '#0891b2', '#db2777', '#65a30d']
  const STAT_CARDS = [
    { label: 'Total Page Views', value: visitors.length, icon: Eye, color: 'bg-blue-50', iconColor: 'text-blue-600', change: '+18%' },
    { label: 'Published Projects', value: publishedProjects, icon: FolderOpen, color: 'bg-purple-50', iconColor: 'text-purple-600', change: '+12%' },
    { label: 'Active Services', value: publishedServices, icon: Briefcase, color: 'bg-emerald-50', iconColor: 'text-emerald-600', change: '+8%' },
    { label: 'Unread Messages', value: unreadMessages, icon: MessageSquare, color: 'bg-rose-50', iconColor: 'text-rose-600', change: '+5%' },
  ]

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map(card => {
          const Icon = card.icon
          return (
            <div key={card.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center mb-3`}>
                <Icon className={`w-5 h-5 ${card.iconColor}`} />
              </div>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{card.label}</p>
              <div className="flex items-center gap-1 mt-2">
                <TrendingUp className="w-3 h-3 text-green-500" />
                <span className="text-xs font-medium text-green-600">{card.change}</span>
                <span className="text-xs text-gray-400">this month</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Visitor trend + Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-5">Daily Visitors (30 days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={visitorsByDay}>
              <defs>
                <linearGradient id="visGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} interval={6} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', fontSize: 12 }} />
              <Area type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} fill="url(#visGrad)" name="Visitors" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-5">Messages Received (30 days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={messagesByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} interval={6} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', fontSize: 12 }} />
              <Bar dataKey="count" fill="#7c3aed" radius={[4, 4, 0, 0]} name="Messages" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Devices + Countries */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Device breakdown */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Devices</h3>
          {deviceChartData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={deviceChartData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" stroke="none">
                    {deviceChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v: any) => v} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-3 space-y-1.5">
                {deviceChartData.map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-gray-600">{d.name}</span>
                    </div>
                    <span className="font-semibold text-gray-900">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <p className="text-gray-400 text-sm text-center py-10">No data yet</p>}
        </div>

        {/* Top countries */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Top Countries</h3>
          {topCountries.length > 0 ? (
            <div className="space-y-3">
              {topCountries.map(([country, count], i) => {
                const max = topCountries[0][1]
                return (
                  <div key={country}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-700 font-medium">{country}</span>
                      <span className="text-gray-500">{count}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500" style={{ width: `${(count / max) * 100}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : <p className="text-gray-400 text-sm text-center py-10">No data yet</p>}
        </div>

        {/* Top pages */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Top Pages</h3>
          {topPagesList.length > 0 ? (
            <div className="space-y-2">
              {topPagesList.map(([path, count]) => (
                <div key={path} className="flex items-center justify-between text-xs py-1 border-b border-gray-50 last:border-0">
                  <span className="text-gray-600 font-mono truncate max-w-[150px]">{path}</span>
                  <span className="font-semibold text-gray-900 shrink-0 ml-2">{count}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-gray-400 text-sm text-center py-10">No data yet</p>}
        </div>
      </div>

      {/* Service views */}
      {services.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-5">Service Views</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={services.map(s => ({ name: s.title, views: s.view_count || 0 }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', fontSize: 12 }} />
              <Bar dataKey="views" radius={[6, 6, 0, 0]} name="Views">
                {services.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
