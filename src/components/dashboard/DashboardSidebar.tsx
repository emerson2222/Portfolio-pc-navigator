'use client'

import Link from '@/components/shared/PortfolioLink'
import { useRelativePathname } from '@/components/shared/PortfolioContext'
import {
  LayoutDashboard, Briefcase, FolderOpen, Activity, Image, Tag,
  MessageSquare, Users, Settings, User, Share2, BarChart2,
  Eye, FileText, HardDrive, Star, BookOpen, X, Loader2, UserCheck, Wrench, TrendingUp, HelpCircle, Sparkles
} from 'lucide-react'
import { cn } from '@/lib/utils'
import BrandLogo from '@/components/brand/BrandLogo'
import RouteLoadingLink from '@/components/shared/RouteLoadingLink'
import { useScrollLock } from '@/hooks/useScrollLock'
import { useEffect } from 'react'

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
    title: 'PAGE CONTENT',
    items: [
      { icon: Wrench, label: 'Skills', href: '/dashboard/skills' },
      { icon: TrendingUp, label: 'Statistics', href: '/dashboard/statistics' },
      { icon: HelpCircle, label: 'FAQs', href: '/dashboard/faqs' },
      { icon: Sparkles, label: 'Why Choose Me', href: '/dashboard/highlights' },
      { icon: Tag, label: 'Blog Categories', href: '/dashboard/blog-categories' },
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

interface DashboardSidebarProps {
  mobileOpen?: boolean
  onClose?: () => void
  siteName?: string
  isSuperAdmin?: boolean
}

export default function DashboardSidebar({ mobileOpen = false, onClose, siteName, isSuperAdmin = false }: DashboardSidebarProps) {
  // while the drawer is open the page behind it must not scroll
  useScrollLock(mobileOpen)
  useEffect(() => {
    if (!mobileOpen) return
    const closeOnDesktop = () => { if (window.innerWidth >= 768) onClose?.() }
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose?.() }
    window.addEventListener('resize', closeOnDesktop)
    document.addEventListener('keydown', closeOnEscape)
    return () => { window.removeEventListener('resize', closeOnDesktop); document.removeEventListener('keydown', closeOnEscape) }
  }, [mobileOpen, onClose])

  const pathname = useRelativePathname()
  const sections = isSuperAdmin
    ? [...NAV_SECTIONS, { title: 'ADMIN', items: [{ icon: UserCheck, label: 'Users', href: '/dashboard/users', badge: false }] }]
    : NAV_SECTIONS

  const nav = (
    <>
      <div className="flex items-center justify-between border-b border-gray-100 p-4 md:p-5">
        <BrandLogo siteName={siteName} compact />
        <button type="button" onClick={onClose} aria-label="Close dashboard menu" className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:hidden">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto overscroll-contain p-3 md:p-4" aria-label="Dashboard navigation">
        {sections.map(section => (
          <div key={section.title}>
            <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-gray-400">{section.title}</p>
            <ul className="space-y-0.5">
              {section.items.map(item => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`))
                const Icon = item.icon
                return (
                  <li key={item.href}>
                    <RouteLoadingLink
                      href={item.href}
                      ariaLabel={`Open ${item.label}`}
                      onClick={() => onClose?.()}
                      className={cn(
                        'flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                        isActive ? 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-100' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      )}
                    >
                      <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-blue-600' : 'text-gray-400')} />
                      <span>{item.label}</span>
                      {item.badge && <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">!</span>}
                    </RouteLoadingLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-3 md:p-4">
        <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 p-4 text-white">
          <div className="mb-2 flex items-center gap-2"><Star className="h-4 w-4 fill-yellow-300 text-yellow-300" /><span className="text-sm font-semibold">Upgrade Your Plan</span></div>
          <p className="mb-3 text-xs text-blue-100">Unlock more features and grow your business.</p>
          <button type="button" className="w-full rounded-lg bg-white px-3 py-2 text-sm font-semibold text-blue-600 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Upgrade Now</button>
        </div>
      </div>
    </>
  )

  return (
    <>
      <div className={cn('fixed inset-0 z-40 touch-none bg-slate-950/40 backdrop-blur-[2px] transition-opacity md:hidden', mobileOpen ? 'visible opacity-100' : 'pointer-events-none invisible opacity-0')} onClick={onClose} aria-hidden="true" />
      <aside className={cn('fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(19rem,88vw)] shrink-0 flex-col overflow-hidden bg-white shadow-2xl transition-transform duration-200 ease-out md:static md:z-auto md:w-64 md:translate-x-0 md:shadow-sm', mobileOpen ? 'translate-x-0' : '-translate-x-full')}>
        {nav}
      </aside>
    </>
  )
}
