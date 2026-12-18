'use client'

import { usePortfolio } from '@/components/shared/PortfolioContext'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Mail, Phone, MapPin, Clock, MessageCircle, Send, ChevronDown, Facebook, Linkedin, Twitter, Instagram } from 'lucide-react'
import { submitContactForm } from '@/lib/actions/index'
import type { SocialLink, FAQ } from '@/types'

const SOCIAL_ICONS: Record<string, any> = { Facebook, LinkedIn: Linkedin, Twitter, Instagram, WhatsApp: MessageCircle }

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  subject: z.string().optional(),
  service_interest: z.string().optional(),
  website: z.string().optional(),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

const SERVICES = ['Website Development', 'Logo Design', 'Mobile App', 'CCTV Installation', 'Computer Services', 'Networking', 'Other']

interface ContactContentProps {
  settings: Record<string, any>
  socialLinks: SocialLink[]
  faqs: FAQ[]
}

export default function ContactContent({ settings, socialLinks, faqs }: ContactContentProps) {
  const portfolio = usePortfolio()
  const [sending, setSending] = useState(false)
  const [openFaq, setOpenFaq] = useState<string | null>(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async (data: any) => {
    setSending(true)
    try {
      await submitContactForm(portfolio.id, data)
      toast.success('Message sent! I\'ll get back to you soon. 🎉')
      reset()
    } catch {
      toast.error('Could not send your message. If you sent several already, please wait a little and try again.')
    } finally {
      setSending(false)
    }
  }

  const contactItems = [
    { icon: Mail, label: 'Email', value: settings.contact_email, href: `mailto:${settings.contact_email}`, color: '#2563eb' },
    { icon: Phone, label: 'Phone', value: settings.contact_phone, href: `tel:${settings.contact_phone}`, color: '#059669' },
    { icon: MessageCircle, label: 'WhatsApp', value: settings.contact_whatsapp, href: `https://wa.me/${(settings.contact_whatsapp || '').replace(/\D/g, '')}`, color: '#25D366' },
    { icon: MapPin, label: 'Location', value: settings.contact_address, color: '#dc2626' },
    { icon: Clock, label: 'Working Hours', value: settings.contact_hours, color: '#d97706' },
  ].filter(i => i.value)

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-14">
          <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-2">Get In Touch</p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 mb-4">Let's Work Together</h1>
          <p className="text-gray-500 max-w-xl mx-auto">Have a project in mind? I'd love to hear about it. Send me a message and I'll get back to you as soon as possible.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-16">
          {/* Left: contact info */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-semibold text-gray-900 mb-5">Contact Information</h2>
              <div className="space-y-4">
                {contactItems.map((item) => {
                  const Icon = item.icon
                  const content = (
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${item.color}15` }}>
                        <Icon className="w-5 h-5" style={{ color: item.color }} />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-0.5">{item.label}</p>
                        <p className="text-sm font-medium text-gray-900">{item.value}</p>
                      </div>
                    </div>
                  )
                  return item.href ? (
                    <a key={item.label} href={item.href} target={item.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="block hover:opacity-80 transition-opacity">{content}</a>
                  ) : (
                    <div key={item.label}>{content}</div>
                  )
                })}
              </div>
            </div>

            {/* Social links */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Follow Me</h3>
              <div className="flex gap-3">
                {socialLinks.map(s => {
                  const Icon = SOCIAL_ICONS[s.platform] || MessageCircle
                  return (
                    <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer"
                      className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center text-gray-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 transition-all">
                      <Icon className="w-4 h-4" />
                    </a>
                  )
                })}
              </div>
            </div>

            {/* WhatsApp CTA */}
            {settings.contact_whatsapp && (
              <a
                href={`https://wa.me/${settings.contact_whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 w-full py-4 rounded-2xl bg-[#25D366] text-white font-semibold hover:bg-[#22c55e] transition-colors shadow-lg shadow-green-200"
              >
                <MessageCircle className="w-5 h-5" />
                Chat on WhatsApp
              </a>
            )}
          </div>

          {/* Right: contact form */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
            <h2 className="font-semibold text-gray-900 mb-6">Send a Message</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* spam trap: real visitors never see or fill this */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>Website<input type="text" tabIndex={-1} autoComplete="off" {...register('website')} /></label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Your Name *</label>
                  <input {...register('name')} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all" placeholder="Emerson" />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message as string}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address *</label>
                  <input {...register('email')} type="email" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all" placeholder="eme@gmail.com" />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message as string}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                  <input {...register('phone')} type="tel" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all" placeholder="+250 788 000 000" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Service Interest</label>
                  <select {...register('service_interest')} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all bg-white">
                    <option value="">Select a service...</option>
                    {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Subject</label>
                <input {...register('subject')} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all" placeholder="Project inquiry..." />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Message *</label>
                <textarea {...register('message')} rows={5} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all resize-none" placeholder="Tell me about your project..." />
                {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message.message as string}</p>}
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>

        {/* FAQs */}
        {faqs.length > 0 && (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="font-display text-3xl font-bold text-gray-900 mb-2">Frequently Asked Questions</h2>
              <p className="text-gray-500">Quick answers to common questions</p>
            </div>
            <div className="space-y-3">
              {faqs.map(faq => (
                <motion.div
                  key={faq.id}
                  className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                    className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 transition-colors"
                  >
                    <span className="font-medium text-gray-900 text-sm">{faq.question}</span>
                    <ChevronDown className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${openFaq === faq.id ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === faq.id && (
                    <div className="px-6 pb-4">
                      <p className="text-gray-600 text-sm leading-relaxed">{faq.answer}</p>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
