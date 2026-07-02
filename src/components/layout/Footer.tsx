import Link from 'next/link'
import { Facebook, Linkedin, Twitter, Instagram, MessageCircle, Mail, Phone, MapPin, ArrowRight } from 'lucide-react'

const SOCIAL_ICONS: Record<string, any> = {
  Facebook, LinkedIn: Linkedin, Twitter, Instagram, WhatsApp: MessageCircle
}

interface FooterProps {
  settings: Record<string, any>
  footerLinks: any[]
  socialLinks: any[]
}

export default function Footer({ settings, footerLinks, socialLinks }: FooterProps) {
  const siteName = settings.site_name || 'PC Navigator'
  const footerAbout = settings.footer_about || 'Building digital solutions that transform businesses.'
  const copyright = settings.copyright_text || `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`
  const email = settings.contact_email
  const phone = settings.contact_phone
  const address = settings.contact_address

  const sections = footerLinks.reduce((acc: Record<string, any[]>, link: any) => {
    if (!acc[link.section]) acc[link.section] = []
    acc[link.section].push(link)
    return acc
  }, {})

  return (
    <footer className="bg-gray-950 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                PC
              </div>
              <span className="font-display font-bold text-white text-lg">{siteName}</span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">{footerAbout}</p>
            {/* Social links */}
            <div className="flex gap-3">
              {socialLinks.map((s) => {
                const Icon = SOCIAL_ICONS[s.platform] || MessageCircle
                return (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-blue-600 flex items-center justify-center text-gray-400 hover:text-white transition-all duration-200"
                    aria-label={s.platform}
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                )
              })}
            </div>
          </div>

          {/* Link sections */}
          {Object.entries(sections).slice(0, 2).map(([section, links]) => (
            <div key={section}>
              <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">{section}</h3>
              <ul className="space-y-2.5">
                {(links as any[]).map((link) => (
                  <li key={link.id}>
                    <Link
                      href={link.href}
                      className="text-gray-400 hover:text-white text-sm flex items-center gap-1.5 group transition-colors"
                    >
                      <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Contact</h3>
            <ul className="space-y-3">
              {email && (
                <li className="flex items-center gap-3 text-sm text-gray-400">
                  <Mail className="w-4 h-4 text-blue-500 shrink-0" />
                  <a href={`mailto:${email}`} className="hover:text-white transition-colors">{email}</a>
                </li>
              )}
              {phone && (
                <li className="flex items-center gap-3 text-sm text-gray-400">
                  <Phone className="w-4 h-4 text-blue-500 shrink-0" />
                  <a href={`tel:${phone}`} className="hover:text-white transition-colors">{phone}</a>
                </li>
              )}
              {address && (
                <li className="flex items-start gap-3 text-sm text-gray-400">
                  <MapPin className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <span>{address}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">{copyright}</p>
          <div className="flex gap-4">
            {(sections['Legal'] || []).map((link: any) => (
              <Link key={link.id} href={link.href} className="text-gray-500 hover:text-gray-300 text-sm transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
