'use client'

import { motion } from 'framer-motion'
import Link from '@/components/shared/PortfolioLink'
import { ArrowRight, Globe, PenTool, Smartphone, Camera, Monitor, Network, Star } from 'lucide-react'
import type { Service } from '@/types'

const ICON_MAP: Record<string, any> = {
  globe: Globe, 'pen-tool': PenTool, smartphone: Smartphone,
  camera: Camera, monitor: Monitor, network: Network, star: Star,
}

interface ServicesSectionProps { services: Service[] }

export default function ServicesSection({ services }: ServicesSectionProps) {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-2">What I Do</p>
            <h2 className="font-display text-4xl font-bold text-gray-900 mb-3">My Services</h2>
            <p className="text-gray-500">Professional solutions tailored to your needs.</p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 mt-4 md:mt-0 text-blue-600 font-medium hover:gap-3 transition-all group"
          >
            View All Services
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {services.map((service, i) => {
            const Icon = ICON_MAP[service.icon] || Star
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.07 }}
              >
                <Link
                  href={`/services/${service.slug}`}
                  className="group block h-full p-5 rounded-2xl border border-gray-100 bg-white hover:border-blue-200 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                >
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: `${service.icon_color}15` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: service.icon_color }} />
                  </div>
                  <h3 className="font-display font-semibold text-gray-900 text-sm mb-2 group-hover:text-blue-600 transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-gray-500 text-xs leading-relaxed mb-3 line-clamp-3">
                    {service.short_description}
                  </p>
                  {service.price && (
                    <p className="text-blue-600 font-semibold text-sm">
                      From ${service.price}
                    </p>
                  )}
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
