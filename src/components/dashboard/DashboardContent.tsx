'use client'

import Link from 'next/link'
import Image from 'next/image'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import {
  FolderOpen, Briefcase, Users, Eye, MessageSquare, Plus,
  TrendingUp, ArrowUpRight, MoreVertical, Calendar
} from 'lucide-react'
import { formatDate, timeAgo } from '@/lib/utils'
import type { Project, Service, Message } from '@/types'

const VISITOR_DATA = [
  { date: 'May 12', visitors: 1200 }, { date: 'May 13', visitors: 1800 },
  { date: 'May 14', visitors: 2400 }, { date: 'May 15', visitors: 2000 },
  { date: 'May 16', visitors: 2800 }, { date: 'May 17', visitors: 3200 },
  { date: 'May 18', visitors: 3800 },
]

const COUNTRY_DATA = [
  { name: 'Rwanda', value: 45, color: '#2563eb' },
  { name: 'United States', value: 20, color: '#7c3aed' },
  { name: 'India', value: 10, color: '#059669' },
  { name: 'UK', value: 8, color: '#d97706' },
  { name: 'Other', value: 17, color: '#e2e8f0' },
]

const STATUS_COLORS: Record<string, string> = {
  published: 'bg-green-100 text-green-700',
  draft: 'bg-gray-100 text-gray-600',
  archived: 'bg-red-100 text-red-600',
}

interface DashboardContentProps {
  stats: any
  messages: Message[]
  projects: Project[]
  services: Service[]
}

export default function DashboardContent({ stats, messages, projects, services }: DashboardContentProps) {
  const STAT_CARDS = [
    { label: 'Total Projects', value: stats.totalProjects, icon: FolderOpen, color: 'from-blue-500 to-blue-600', bg: 'bg-blue-50', change: '+12%' },
    { label: 'Total Services', value: stats.totalServices, icon: Briefcase, color: 'from-emerald-500 to-emerald-600', bg: 'bg-emerald-50', change: '+8%' },
    { label: 'Total Clients', value: 23, icon: Users, color: 'from-purple-500 to-purple-600', bg: 'bg-purple-50', change: '+15%' },
    { label: 'Total Views', value: `${(stats.totalViews / 1000).toFixed(1)}K`, icon: Eye, color: 'from-amber-500 to-amber-600', bg: 'bg-amber-50', change: '+18%' },
    { label: 'Messages', value: stats.totalMessages, icon: MessageSquare, color: 'from-rose-500 to-rose-600', bg: 'bg-rose-50', change: '+9%' },
  ]

  return (
    <div className="space-y-6 max-w-[1400px]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Welcome back, Emerson! 👋</h1>
          <p className="text-gray-500 text-sm mt-1">Here's what's happening with your portfolio today.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500 bg-white border border-gray-200 rounded-xl px-4 py-2.5">
          <Calendar className="w-4 h-4" />
          {formatDate(new Date(), 'MMM d')} – {formatDate(new Date(), 'MMM d, yyyy')}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {STAT_CARDS.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5 text-gray-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{card.label}</p>
              <div className="flex items-center gap-1 mt-2">
                <TrendingUp className="w-3 h-3 text-green-500" />
                <span className="text-xs font-medium text-green-600">{card.change}</span>
                <span className="text-xs text-gray-400">vs last 7 days</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visitors chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Visitors Overview</h3>
            <select className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 bg-white">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>Last 90 Days</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={VISITOR_DATA}>
              <defs>
                <linearGradient id="visitorsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="visitors" stroke="#2563eb" strokeWidth={2.5} fill="url(#visitorsGrad)" dot={{ fill: '#2563eb', r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Country pie chart */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Visitors by Country</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={COUNTRY_DATA} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" stroke="none">
                {COUNTRY_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(v: any) => `${v}%`} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-1.5">
            {COUNTRY_DATA.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-gray-600 text-xs">{d.name}</span>
                </div>
                <span className="font-medium text-gray-900 text-xs">{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Projects + Services tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Latest projects */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Latest Projects</h3>
            <Link href="/dashboard/portfolio" className="text-sm text-blue-600 hover:underline font-medium">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs text-gray-400 border-b border-gray-50">
                  <th className="text-left px-5 py-3 font-medium">Project</th>
                  <th className="text-left px-3 py-3 font-medium">Category</th>
                  <th className="text-left px-3 py-3 font-medium">Date</th>
                  <th className="text-left px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3" />
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-8 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                          {p.thumbnail && <img src={p.thumbnail} alt="" className="w-full h-full object-cover" />}
                        </div>
                        <span className="text-sm font-medium text-gray-900 truncate max-w-[120px]">{p.title}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-lg font-medium">
                        {p.category?.name || '—'}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs text-gray-500">{p.completion_date ? formatDate(p.completion_date, 'MMM d, yyyy') : '—'}</td>
                    <td className="px-3 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${STATUS_COLORS[p.status] || 'bg-gray-100 text-gray-600'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <button className="p-1 text-gray-400 hover:text-gray-600 rounded"><MoreVertical className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top services */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Top Services</h3>
            <Link href="/dashboard/services" className="text-sm text-blue-600 hover:underline font-medium">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs text-gray-400 border-b border-gray-50">
                  <th className="text-left px-5 py-3 font-medium">Service</th>
                  <th className="text-right px-5 py-3 font-medium">Orders</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s, i) => (
                  <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${s.icon_color}15` }}>
                          <span className="text-base">🌐</span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">{s.title}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right text-sm font-semibold text-gray-900">
                      {15 - i * 2}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Quick Actions
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Add Service', href: '/dashboard/services/new', emoji: '🛠️' },
            { label: 'Add Project', href: '/dashboard/portfolio/new', emoji: '📁' },
            { label: 'Add Activity', href: '/dashboard/activities/new', emoji: '📸' },
            { label: 'New Blog Post', href: '/dashboard/blog/new', emoji: '✍️' },
            { label: 'Upload Media', href: '/dashboard/media', emoji: '🖼️' },
            { label: 'View Messages', href: '/dashboard/messages', emoji: '💬' },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-blue-50 hover:border-blue-200 border border-gray-100 transition-all text-center group"
            >
              <span className="text-2xl">{action.emoji}</span>
              <span className="text-xs font-medium text-gray-700 group-hover:text-blue-700">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
