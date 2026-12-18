import type { Metadata } from 'next'
import Script from 'next/script'
import { PortfolioProvider } from '@/components/shared/PortfolioContext'
import { getBranding, getSiteProfile, requirePortfolio } from '@/lib/portfolio/server'
import { createPublicClient } from '@/lib/supabase/public'
import { ROOT_USERNAME } from '@/lib/portfolio/paths'
import { GA_PATTERN, accentStyle } from '@/lib/portfolio/theme'

// Public pages are built once, then served from cache and refreshed at most once a minute.
export const revalidate = 60
export const dynamicParams = true
export async function generateStaticParams() {
  try {
    const { data } = await createPublicClient().rpc('list_portfolios')
    return ((data ?? []) as { username: string }[]).map(p => ({ username: p.username }))
  } catch {
    return [] // pages are then built on the first visit instead
  }
}

type Props = { children: React.ReactNode; params: Promise<{ username: string }> }

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { id } = await requirePortfolio(params)
  const site = await getSiteProfile(id)
  return { title: { default: `${site.siteName} - ${site.headline}`, template: `%s | ${site.siteName}` }, description: site.description }
}

export default async function PortfolioLayout({ children, params }: Props) {
  const portfolio = await requirePortfolio(params)
  const { accent, analyticsId } = await getBranding(portfolio.id)
  // each portfolio uses its own Google Analytics id; the root portfolio keeps the original one
  const gaId = analyticsId && GA_PATTERN.test(analyticsId) ? analyticsId : portfolio.username === ROOT_USERNAME ? 'G-YMK7RYXQWP' : null
  return (
    <PortfolioProvider portfolio={portfolio}>
      <div className="contents" style={accentStyle(accent)}>{children}</div>
      {gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="gtag" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
          </Script>
        </>
      )}
    </PortfolioProvider>
  )
}
