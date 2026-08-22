'use client'

import Link, { type LinkProps } from 'next/link'
import { useState, type MouseEvent, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RouteLoadingLinkProps extends LinkProps {
  children: ReactNode
  className?: string
  ariaLabel?: string
  target?: string
  loadingLabel?: string
}

export default function RouteLoadingLink({ children, className, ariaLabel, onClick, target, loadingLabel = 'Opening…', ...props }: RouteLoadingLinkProps) {
  const [pending, setPending] = useState(false)

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (pending && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && target !== '_blank') {
      event.preventDefault()
      return
    }
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || target === '_blank') {
      onClick?.(event)
      return
    }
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
