import { pageMetadata, requirePortfolio } from '@/lib/portfolio/server'
import { getSettings, getSocialLinks } from '@/lib/actions/settings'
import { getFAQs } from '@/lib/actions/index'
import ContactContent from '@/components/public/ContactContent'

export function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  return pageMetadata(params, '/contact', {
  title: 'Contact',
  description: 'Get in touch for your technology and creative service needs.',
})
}

export default async function ContactPage({ params }: { params: Promise<{ username: string }> }) {
  const { id } = await requirePortfolio(params)
  const [settings, socialLinks, faqs] = await Promise.all([
    getSettings(id), getSocialLinks(id), getFAQs(id)
  ])

  return <ContactContent settings={settings} socialLinks={socialLinks} faqs={faqs} />
}
