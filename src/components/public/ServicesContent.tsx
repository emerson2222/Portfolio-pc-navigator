'use client'

import { motion } from 'framer-motion'
import Link from '@/components/shared/PortfolioLink'
import Image from 'next/image'
import { Globe, PenTool, Smartphone, Camera, Monitor, Network, Star, CheckCircle2, ArrowRight } from 'lucide-react'
import type { Service, Category } from '@/types'

const ICON_MAP: Record<string, any> = {
  globe: Globe, 'pen-tool': PenTool, smartphone: Smartphone,
  camera: Camera, monitor: Monitor, network: Network, star: Star,
}

interface ServicesContentProps { services: Service[]; categories: Category[] }

export default function ServicesContent({ services }: ServicesContentProps) {
  return (
    <div className="pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-2">What I Offer</p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 mb-4">My Services</h1>
          <p className="text-gray-500 max-w-xl mx-auto">Professional technology and creative solutions tailored to help your business grow and succeed.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, i) => {
            const Icon = ICON_MAP[service.icon] || Star
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <Link
                  href={`/services/${service.slug}`}
                  className="group block h-full bg-white rounded-2xl border border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden"
                >
                  {service.cover_image && (
                    <div className="relative h-44 overflow-hidden bg-gray-100">
                      <Image src={service.cover_image} alt={service.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-all" style={{ backgroundColor: `${service.icon_color}15` }}>
                      <Icon className="w-6 h-6 transition-transform group-hover:scale-110" style={{ color: service.icon_color }} />
                    </div>
                    <h3 className="font-display font-bold text-gray-900 text-lg mb-2 group-hover:text-blue-600 transition-colors">{service.title}</h3>
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">{service.short_description}</p>

                    {/* Features */}
                    {service.features && service.features.length > 0 && (
                      <ul className="space-y-1.5 mb-5">
                        {service.features.slice(0, 3).map(f => (
                          <li key={f.id} className="flex items-center gap-2 text-xs text-gray-600">
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0" />
                            {f.feature}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      {service.price ? (
                        <p className="text-blue-600 font-semibold">From ${service.price}</p>
                      ) : <span />}
                      <span className="flex items-center gap-1 text-sm text-blue-600 font-medium group-hover:gap-2 transition-all">
                        Learn More <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
