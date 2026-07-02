'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Briefcase, FolderOpen, Activity, Image, Tag,
  MessageSquare, Users, Settings, User, Share2, BarChart2,
  Eye, FileText, HardDrive, ChevronDown, Star, BookOpen
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_SECTIONS = [
  {
    title: 'MANAGE',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
      { icon: Briefcase, label: 'Services', href: '/dashboard/services' },
      { icon: FolderOpen, label: 'Portfolio', href: '/dashboard/portfolio' },
      { icon: Activity, label: 'Activities', href: '/dashboard/activities' },
      { icon: Image, label: 'Gallery', href: '/dashboard/gallery' },
      { icon: Tag, label: 'Categories', href: '/dashboard/categories' },
      { icon: Star, label: 'Testimonials', href: '/dashboard/testimonials' },
      { icon: BookOpen, label: 'Blog', href: '/dashboard/blog' },
      { icon: MessageSquare, label: 'Messages', href: '/dashboard/messages', badge: true },
      { icon: Users, label: 'Contacts', href: '/dashboard/contacts' },
    ]
  },
  {
    title: 'ANALYTICS',
    items: [
      { icon: BarChart2, label: 'Analytics', href: '/dashboard/analytics' },
      { icon: Eye, label: 'Visitors', href: '/dashboard/visitors' },
      { icon: FileText, label: 'Reports', href: '/dashboard/reports' },
    ]
  },
  {
    title: 'OTHERS',
    items: [
      { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
      { icon: User, label: 'Profile', href: '/dashboard/profile' },
      { icon: Share2, label: 'Social Links', href: '/dashboard/social-links' },
      { icon: HardDrive, label: 'Media Library', href: '/dashboard/media' },
    ]
  }
]

export default function DashboardSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 bg-white border-r border-gray-100 flex flex-col h-full overflow-y-auto shrink-0 shadow-sm">
      {/* Logo */}
      <div className="p-5 border-b border-gray-100">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
            PC
          </div>
          <span className="font-display font-bold text-gray-900">PC Navigator</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-6">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title}>
            <p className="text-xs font-semibold text-gray-400 tracking-wider mb-2 px-3">{section.title}</p>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href
                const Icon = item.icon
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                        isActive
                          ? 'bg-blue-50 text-blue-700 border border-blue-100'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      )}
                    >
                      <Icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-blue-600' : 'text-gray-400')} />
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="ml-auto bg-blue-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                          !
                        </span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Upgrade banner */}
      <div className="p-4">
        <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 text-white">
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-4 h-4 fill-yellow-300 text-yellow-300" />
            <span className="font-semibold text-sm">Upgrade Your Plan</span>
          </div>
          <p className="text-blue-100 text-xs mb-3">Unlock more features and grow your business.</p>
          <button className="w-full py-2 px-3 rounded-lg bg-white text-blue-600 text-sm font-semibold hover:bg-blue-50 transition-colors">
            Upgrade Now
          </button>
        </div>
      </div>
    </aside>
  )
}
