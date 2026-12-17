'use client'

import { usePortfolioPath } from '@/components/shared/PortfolioContext'

import type { LinkProps } from 'next/link'
import Link from '@/components/shared/PortfolioLink'
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RouteLoadingLinkProps extends LinkProps {
  children: ReactNode
  className?: string
  ariaLabel?: string
  target?: string
  loadingLabel?: string
}

function getTargetPath(href: RouteLoadingLinkProps['href']) {
  if (typeof href !== 'string') return null
  try {
    return new URL(href, window.location.origin).pathname
  } catch {
    return href.split(/[?#]/)[0]
  }
}

export default function RouteLoadingLink({ children, className, ariaLabel, onClick, target, loadingLabel = 'Opening…', ...props }: RouteLoadingLinkProps) {
  const pathname = usePathname()
  const path = usePortfolioPath()
  const [pending, setPending] = useState(false)
  const [pendingPath, setPendingPath] = useState<string | null>(null)

  useEffect(() => {
    if (!pending) return

    const handleAnotherNavigation = (event: Event) => {
      const navigation = event as CustomEvent<string>
      if (navigation.detail !== pendingPath) setPending(false)
    }
    const handleTimeout = () => setPending(false)

    window.addEventListener('pcn:navigation-start', handleAnotherNavigation)
    const timeoutId = window.setTimeout(handleTimeout, 15000)
    return () => {
      window.removeEventListener('pcn:navigation-start', handleAnotherNavigation)
      window.clearTimeout(timeoutId)
    }
  }, [pending, pendingPath])

  useEffect(() => {
    if (pending && pendingPath && pathname === pendingPath) {
      setPending(false)
      setPendingPath(null)
    }
  }, [pathname, pending, pendingPath])

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || target === '_blank') {
      onClick?.(event)
      return
    }
    if (pending) {
      event.preventDefault()
      return
    }

    const targetPath = getTargetPath(typeof props.href === 'string' ? path(props.href) : props.href)
    if (!targetPath || targetPath === pathname) {
      onClick?.(event)
      return
    }

    event.currentTarget.setAttribute('aria-busy', 'true')
    window.dispatchEvent(new CustomEvent('pcn:navigation-start', { detail: targetPath }))
    setPendingPath(targetPath)
    setPending(true)
    onClick?.(event)
  }

  return (
    <Link
      {...props}
      target={target}
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-busy={pending || undefined}
      className={cn('relative', className)}
    >
      <span className={cn('transition-opacity', pending && 'opacity-25')}>{children}</span>
      {pending && (
        <span className="absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-[inherit] bg-white/85 text-sm font-semibold text-blue-700 backdrop-blur-sm" aria-live="polite">
          <Loader2 className="h-4 w-4 animate-spin" />
          {loadingLabel}
        </span>
      )}
    </Link>
  )
}
