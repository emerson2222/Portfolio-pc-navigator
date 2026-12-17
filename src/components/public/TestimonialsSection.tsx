'use client'

import { motion } from 'framer-motion'
import Link from '@/components/shared/PortfolioLink'
import Image from 'next/image'
import { Star, MessageCircle } from 'lucide-react'
import { getInitials } from '@/lib/utils'
import type { Testimonial } from '@/types'

interface TestimonialsProps { testimonials: Testimonial[] }

export function TestimonialsSection({ testimonials }: TestimonialsProps) {
  if (!testimonials.length) return null

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-2">Testimonials</p>
          <h2 className="font-display text-4xl font-bold text-gray-900 mb-3">What Clients Say</h2>
          <p className="text-gray-500">Real feedback from real clients</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all"
            >
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < t.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} />
                ))}
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mb-5">"{t.content}"</p>
              <div className="flex items-center gap-3">
                {t.client_avatar ? (
                  <Image src={t.client_avatar} alt={t.client_name} width={40} height={40} className="rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                    {getInitials(t.client_name)}
                  </div>
                )}
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{t.client_name}</p>
                  {(t.client_title || t.client_company) && (
                    <p className="text-gray-400 text-xs">{[t.client_title, t.client_company].filter(Boolean).join(', ')}</p>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default TestimonialsSection

// ContactCTA
interface ContactCTAProps { settings: Record<string, any> }

export function ContactCTASection({ settings }: ContactCTAProps) {
  const whatsapp = settings.contact_whatsapp

  return (
    <section className="py-16 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100 p-10 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white text-2xl shrink-0">
              💼
            </div>
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-gray-900 mb-1">Have a project in mind?</h2>
              <p className="text-gray-500">Let's work together to bring your ideas to life.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 shrink-0">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-lg shadow-blue-200 hover:shadow-xl transition-all hover:-translate-y-0.5"
            >
              Contact Me →
            </Link>
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold hover:border-green-300 hover:text-green-600 transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
