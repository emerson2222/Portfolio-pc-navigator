import Image from 'next/image'
import Link from '@/components/shared/PortfolioLink'
import { cn } from '@/lib/utils'

interface BrandLogoProps {
  siteName?: string
  href?: string
  showName?: boolean
  dark?: boolean
  compact?: boolean
  className?: string
}

export default function BrandLogo({
  siteName = 'PC Navigator',
  href = '/',
  showName = true,
  dark = false,
  compact = false,
  className,
}: BrandLogoProps) {
  const content = (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105',
        compact ? 'h-8 w-8' : 'h-10 w-10',
        dark ? 'bg-white/10 ring-1 ring-white/15' : 'bg-white shadow-sm ring-1 ring-slate-200/80'
      )}>
        <Image
          src="/brand/pc-navigator-mark.svg"
          alt=""
          width={compact ? 26 : 32}
          height={compact ? 26 : 32}
          priority
          className={compact ? 'h-6 w-6' : 'h-8 w-8'}
        />
      </span>
      {showName && (
        <span className={cn(
          'font-display font-bold tracking-tight',
          compact ? 'text-base' : 'text-lg',
          dark ? 'text-white' : 'text-slate-950'
        )}>
          {siteName}
        </span>
      )}
    </span>
  )

  return href ? <Link href={href} className="group inline-flex">{content}</Link> : content
}
