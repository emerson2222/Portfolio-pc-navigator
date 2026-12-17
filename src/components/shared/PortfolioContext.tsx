'use client'

import { createContext, useCallback, useContext, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { withUsername, withoutUsername } from '@/lib/portfolio/paths'

type Portfolio = { id: string; username: string }

const PortfolioContext = createContext<Portfolio | null>(null)

export function PortfolioProvider({ portfolio, children }: { portfolio: Portfolio; children: ReactNode }) {
  return <PortfolioContext.Provider value={portfolio}>{children}</PortfolioContext.Provider>
}

export function useOptionalPortfolio() {
  return useContext(PortfolioContext)
}

export function usePortfolio() {
  const portfolio = useContext(PortfolioContext)
  if (!portfolio) throw new Error('usePortfolio must be used inside a portfolio')
  return portfolio
}

export function usePortfolioPath() {
  const username = useContext(PortfolioContext)?.username
  return useCallback((href: string) => withUsername(username, href), [username])
}

/** The current address without the leading /username, for highlighting menu items. */
export function useRelativePathname() {
  return withoutUsername(useContext(PortfolioContext)?.username, usePathname())
}
