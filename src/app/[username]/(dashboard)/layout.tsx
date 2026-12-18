import { redirect } from 'next/navigation'
import { requireUser } from '@/lib/auth'
import { getSiteProfile, requirePortfolio } from '@/lib/portfolio/server'
import DashboardShell from '@/components/dashboard/DashboardShell'

export const dynamic = 'force-dynamic'
export const metadata = { robots: { index: false, follow: false } }

export default async function DashboardLayout({ children, params }: { children: React.ReactNode; params: Promise<{ username: string }> }) {
  const portfolio = await requirePortfolio(params)
  const session = await requireUser().catch(() => null)
  if (!session) redirect(`/auth/login?next=${encodeURIComponent(`/${portfolio.username}/dashboard`)}`)
  if (session.user.id !== portfolio.id) redirect(`/${session.profile.username}/dashboard`)

  const { siteName } = await getSiteProfile(portfolio.id)
  return <DashboardShell user={session.profile} siteName={siteName}>{children}</DashboardShell>
}
