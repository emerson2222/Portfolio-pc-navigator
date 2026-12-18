'use client'

import { useEffect, useRef, useState } from 'react'
import Link from '@/components/shared/PortfolioLink'
import Image from 'next/image'
import { Menu, Search, Bell, ChevronDown, LogOut, User, Settings, ExternalLink, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { getInitials } from '@/lib/utils'
import type { Profile } from '@/types'
import RouteLoadingLink from '@/components/shared/RouteLoadingLink'

interface DashboardHeaderProps {
  user: Profile | null
  onMenuClick?: () => void
}

export default function DashboardHeader({ user, onMenuClick }: DashboardHeaderProps) {
  const [showDropdown, setShowDropdown] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const router = useRouter()
  const menuRef = useRef<HTMLDivElement>(null)

  // close the account menu when clicking elsewhere or pressing Escape
  useEffect(() => {
    if (!showDropdown) return
    const outside = (event: PointerEvent) => { if (!menuRef.current?.contains(event.target as Node)) setShowDropdown(false) }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setShowDropdown(false) }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [showDropdown])

  const handleLogout = async () => {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
      window.location.assign('/auth/login')
    } catch {
      setLoggingOut(false)
    }
  }

  return (
    <header className="flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-gray-100 bg-white px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button type="button" onClick={onMenuClick} aria-label="Open dashboard menu" className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:hidden">
          <Menu className="h-5 w-5" />
        </button>
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input type="search" aria-label="Search dashboard" placeholder="Search..." className="w-64 rounded-xl border border-gray-200 bg-gray-50 py-2 pl-9 pr-4 text-sm transition-all focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
        </div>
        <p className="truncate text-sm font-semibold text-gray-800 md:hidden">My dashboard</p>
      </div>

      <div className="flex items-center gap-1 md:gap-3"
>
        <button type="button" aria-label="Notifications" className="relative rounded-xl p-2 text-gray-500 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <Link href="/" target="_blank" className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:flex"
>
          <ExternalLink className="h-4 w-4" />
          View Site
        </Link>

        <div className="relative" ref={menuRef}>
          <button type="button" onClick={() => setShowDropdown(current => !current)} aria-label="Open account menu" aria-expanded={showDropdown} className="flex items-center gap-2 rounded-xl p-1.5 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:gap-2.5 sm:pl-2 sm:pr-3">
            {user?.avatar_url ? <Image src={user.avatar_url} alt={user.full_name || ''} width={32} height={32} className="h-8 w-8 rounded-full object-cover" /> : <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-xs font-bold text-white">{getInitials(user?.full_name || user?.email || 'A')}</div>}
            <div className="hidden text-left sm:block"><p className="text-sm font-semibold leading-tight text-gray-900">{user?.full_name || 'Account'}</p><p className="text-xs capitalize text-gray-500">{user?.role}</p></div>
            <ChevronDown className="h-4 w-4 text-gray-400" />
          </button>

          {showDropdown && (
            <div className="absolute right-0 top-full z-50 mt-2 w-[min(13rem,calc(100vw-2rem))] rounded-2xl border border-gray-100 bg-white py-1 shadow-xl">
              <RouteLoadingLink href="/dashboard/profile" onClick={() => setShowDropdown(false)} className="flex min-h-11 items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50" ariaLabel="Open profile"><User className="h-4 w-4 text-gray-400" />Profile</RouteLoadingLink>
              <RouteLoadingLink href="/dashboard/settings" onClick={() => setShowDropdown(false)} className="flex min-h-11 items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50" ariaLabel="Open settings"><Settings className="h-4 w-4 text-gray-400" />Settings</RouteLoadingLink>
              <div className="my-1 h-px bg-gray-100" />
              <button type="button" onClick={handleLogout} disabled={loggingOut} className="flex min-h-11 w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60">
                {loggingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
                {loggingOut ? 'Signing out...' : 'Sign out'}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
