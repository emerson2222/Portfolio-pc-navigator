import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { getSettings, getNavigation, getFooterLinks, getSocialLinks } from '@/lib/actions/settings'

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, navigation, footerLinks, socialLinks] = await Promise.all([
    getSettings(),
    getNavigation(),
    getFooterLinks(),
    getSocialLinks(),
  ])

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} navigation={navigation} socialLinks={socialLinks} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} footerLinks={footerLinks} socialLinks={socialLinks} />
    </div>
  )
}
