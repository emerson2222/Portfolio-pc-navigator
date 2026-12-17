'use client'

import { motion } from 'framer-motion'
import Link from '@/components/shared/PortfolioLink'
import Image from 'next/image'
import { ArrowRight, Facebook, Linkedin, Twitter, Instagram, MessageCircle } from 'lucide-react'
import type { Statistic, SocialLink } from '@/types'

const SOCIAL_ICONS: Record<string, any> = {
  Facebook, LinkedIn: Linkedin, Twitter, Instagram, WhatsApp: MessageCircle
}

interface HeroProps {
  settings: Record<string, any>
  statistics: Statistic[]
  socialLinks: SocialLink[]
}

export default function HeroSection({ settings, statistics, socialLinks }: HeroProps) {
  const greeting = settings.hero_greeting || 'Hello, I\'m'
  const name = settings.hero_name || settings.site_name || ''
  const title = settings.hero_title || 'Technology Solutions & Creative Services 🚀'
  const description = settings.hero_description || ''
  const ctaPrimary = settings.hero_cta_primary || 'View My Work'
  const ctaSecondary = settings.hero_cta_secondary || 'Explore Services'
  const heroImage = settings.hero_image

  const nameParts = name.split(' ')
  const firstName = nameParts[0]
  const lastName = nameParts.slice(1).join(' ')

  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden bg-white">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 right-0 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-blue-50 to-purple-50 blur-3xl opacity-60" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-blue-50 to-indigo-50 blur-3xl opacity-40" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 border border-amber-100 text-amber-700 text-sm font-medium mb-6"
            >
              <span>👋</span> {greeting}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="font-display text-5xl md:text-6xl lg:text-7xl font-extrabold text-gray-900 mb-4 leading-tight"
            >
              {firstName}{' '}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {lastName}
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-xl font-semibold text-gray-700 mb-4"
            >
              {title}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-gray-500 mb-8 leading-relaxed max-w-md"
            >
              {description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-wrap gap-4 mb-10"
            >
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-lg shadow-blue-200 hover:shadow-xl hover:shadow-blue-200 transition-all duration-200 hover:-translate-y-0.5"
              >
                {ctaPrimary}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold hover:border-blue-300 hover:text-blue-600 transition-all duration-200"
              >
                {ctaSecondary}
              </Link>
            </motion.div>

            {/* Social links */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex items-center gap-3"
            >
              {socialLinks.map((s) => {
                const Icon = SOCIAL_ICONS[s.platform] || MessageCircle
                return (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center text-gray-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
                    aria-label={s.platform}
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                )
              })}
            </motion.div>
          </div>

          {/* Right - image + floating stats */}
          <div className="relative flex justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              {/* Hero image container */}
              <div className="relative w-[360px] h-[440px] md:w-[420px] md:h-[520px]">
                <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-blue-100 to-purple-100 rotate-3" />
                <div className="absolute inset-0 rounded-[2rem] overflow-hidden">
                  {heroImage ? (
                    <Image
                      src={heroImage}
                      alt={name}
                      fill
                      className="object-cover"
                      priority
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-100 via-purple-50 to-indigo-100 flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-300 to-purple-300 mx-auto mb-4 flex items-center justify-center text-white text-4xl font-bold">
                          {firstName[0]}{lastName[0]}
                        </div>
                        <p className="text-gray-500 text-sm">Add your photo in Settings</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Floating stat cards */}
              {statistics.slice(0, 4).map((stat, index) => {
                const positions = [
                  'top-6 -left-16',
                  'top-6 -right-12',
                  'bottom-24 -left-16',
                  'bottom-24 -right-12',
                ]
                const delays = [0.3, 0.4, 0.5, 0.6]
                return (
                  <motion.div
                    key={stat.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: delays[index] }}
                    className={`absolute ${positions[index]} bg-white rounded-2xl shadow-lg p-4 min-w-[130px] border border-gray-100`}
                  >
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
                  </motion.div>
                )
              })}

              {/* Decorative circles */}
              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full border-2 border-dashed border-blue-200 animate-spin" style={{ animationDuration: '20s' }} />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
