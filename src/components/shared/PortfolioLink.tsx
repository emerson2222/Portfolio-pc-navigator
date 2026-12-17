'use client'

import NextLink from 'next/link'
import type { ComponentProps } from 'react'
import { usePortfolioPath } from './PortfolioContext'

/** next/link that keeps visitors inside the current /username. */
export default function PortfolioLink({ href, ...props }: ComponentProps<typeof NextLink>) {
  const path = usePortfolioPath()
  return <NextLink {...props} href={typeof href === 'string' ? path(href) : href} />
}
