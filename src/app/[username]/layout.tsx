import type { Metadata } from 'next'
import Script from 'next/script'
import { PortfolioProvider } from '@/components/shared/PortfolioContext'
import { getSiteProfile, requirePortfolio } from '@/lib/portfolio/server'
import { ROOT_USERNAME } from '@/lib/portfolio/paths'

type Props = { children: React.ReactNode; params: Promise<{ username: string }> }

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { id } = await requirePortfolio(params)
  const site = await getSiteProfile(id)
  return { title: { default: `${site.siteName} - ${site.headline}`, template: `%s | ${site.siteName}` }, description: site.description }
}

export default async function PortfolioLayout({ children, params }: Props) {
  const portfolio = await requirePortfolio(params)
  return (
    <PortfolioProvider portfolio={portfolio}>
      {children}
      {/* This Google Analytics property belongs to the root portfolio only. */}
      {portfolio.username === ROOT_USERNAME && (
        <>
          <Script src="https://www.googletagmanager.com/gtag/js?id=G-YMK7RYXQWP" strategy="afterInteractive" />
          <Script id="gtag" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-YMK7RYXQWP');`}
          </Script>
        </>
      )}
    </PortfolioProvider>
  )
}
