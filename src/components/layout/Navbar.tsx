'use client'

import { useState, useEffect } from 'react'
import Link from '@/components/shared/PortfolioLink'
import { useRelativePathname } from '@/components/shared/PortfolioContext'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Search, UserPlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useScrollLock } from '@/hooks/useScrollLock'
import BrandLogo from '@/components/brand/BrandLogo'
import type { NavItem } from '@/types'

interface NavbarProps {
  settings: Record<string, any>
  navigation: NavItem[]
  socialLinks: any[]
}

export default function Navbar({ settings, navigation }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = useRelativePathname()
  const siteName = settings.site_name || 'PC Navigator'

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => setIsOpen(false), [pathname])

  // the open mobile menu locks the page behind it, and closes if the window grows to desktop size
  useScrollLock(isOpen)
  useEffect(() => {
    if (!isOpen) return
    const closeOnDesktop = () => { if (window.innerWidth >= 768) setIsOpen(false) }
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setIsOpen(false) }
    window.addEventListener('resize', closeOnDesktop)
    document.addEventListener('keydown', closeOnEscape)
    return () => { window.removeEventListener('resize', closeOnDesktop); document.removeEventListener('keydown', closeOnEscape) }
  }, [isOpen])

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100' : 'bg-white'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <BrandLogo siteName={siteName} />

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navigation.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                target={item.open_in_new_tab ? '_blank' : undefined}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  pathname === item.href
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/search"
              className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-all"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </Link>

            <Link
              href="/contact"
              className="hidden md:flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
            >
              Hire Me
            </Link>

            {/* Signed-in visitors are sent straight to their dashboard by the middleware */}
            <Link
              href="/auth/signup"
              className="hidden md:flex items-center gap-2 whitespace-nowrap rounded-xl border border-blue-200 p-2.5 text-blue-700 transition-colors hover:bg-blue-50 xl:px-4 xl:py-1.5"
              aria-label="Create Portfolio"
              title="Create Portfolio"
            >
              <UserPlus className="w-4 h-4" />
              <span className="hidden xl:inline text-sm font-semibold">Create Portfolio</span>
            </Link>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-gray-100 bg-white"
          >
            <nav className="px-4 py-3 space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className={cn(
                    'flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all',
                    pathname === item.href
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-gray-700 hover:bg-gray-50'
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/contact"
                className="flex items-center justify-center px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold mt-2"
              >
                Hire Me
              </Link>
              <Link
                href="/auth/signup"
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-blue-200 text-blue-700 text-sm font-semibold mt-2"
              >
                <UserPlus className="w-4 h-4" />
                Create Portfolio
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
