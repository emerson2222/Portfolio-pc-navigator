import type { Metadata } from 'next'
import { getSettings, getSocialLinks } from '@/lib/actions/settings'
import { getFAQs } from '@/lib/actions/index'
import ContactContent from '@/components/public/ContactContent'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch for your technology and creative service needs.',
}

export default async function ContactPage() {
  const [settings, socialLinks, faqs] = await Promise.all([
    getSettings(), getSocialLinks(), getFAQs()
  ])

  return <ContactContent settings={settings} socialLinks={socialLinks} faqs={faqs} />
}
