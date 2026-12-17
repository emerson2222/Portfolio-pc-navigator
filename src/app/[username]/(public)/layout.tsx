import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { getSettings, getNavigation, getFooterLinks, getSocialLinks } from '@/lib/actions/settings'
import { requirePortfolio } from '@/lib/portfolio/server'

export default async function PublicLayout({ children, params }: { children: React.ReactNode; params: Promise<{ username: string }> }) {
  const { id } = await requirePortfolio(params)
  const [settings, navigation, footerLinks, socialLinks] = await Promise.all([
    getSettings(id),
    getNavigation(id),
    getFooterLinks(id),
    getSocialLinks(id),
  ])

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} navigation={navigation} socialLinks={socialLinks} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} footerLinks={footerLinks} socialLinks={socialLinks} />
    </div>
  )
}
