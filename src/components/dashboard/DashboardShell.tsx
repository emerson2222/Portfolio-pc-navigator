'use client'

import { useState, type ReactNode } from 'react'
import DashboardSidebar from './DashboardSidebar'
import DashboardHeader from './DashboardHeader'
import type { Profile } from '@/types'

interface DashboardShellProps {
  children: ReactNode
  user: Profile | null
  siteName: string
}

export default function DashboardShell({ children, user, siteName }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-dvh overflow-hidden bg-gray-50">
      <DashboardSidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} siteName={siteName} isSuperAdmin={user?.role === 'admin'} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <DashboardHeader user={user} onMenuClick={() => setSidebarOpen(true)} />
        <main data-scroll-container className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
