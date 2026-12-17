'use client'

import { motion } from 'framer-motion'
import Link from '@/components/shared/PortfolioLink'
import Image from 'next/image'
import { ArrowRight, ShieldCheck, Clock, DollarSign, Headphones, Star } from 'lucide-react'
import { timeAgo } from '@/lib/utils'
import type { Activity, ValueProposition } from '@/types'

const PROP_ICONS: Record<string, any> = {
  'shield-check': ShieldCheck, clock: Clock, 'dollar-sign': DollarSign,
  headphones: Headphones, star: Star,
}

interface ActivitiesSectionProps {
  activities: Activity[]
  valueProps: ValueProposition[]
}

export default function ActivitiesSection({ activities, valueProps }: ActivitiesSectionProps) {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Activities feed */}
          <div>
            <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-2">Latest Activities</p>
            <h2 className="font-display text-3xl font-bold text-gray-900 mb-2">What I've Been Up To</h2>
            <p className="text-gray-500 mb-8">See my latest work and activities.</p>

            <div className="space-y-4">
              {activities.map((activity, i) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-4 p-4 rounded-2xl border border-gray-100 hover:border-blue-100 hover:shadow-md transition-all bg-white"
                >
                  {/* Timeline dot */}
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm"
                      style={{ backgroundColor: activity.category?.color || '#2563eb' }}
                    >
                      {activity.title[0]}
                    </div>
                    {i < activities.length - 1 && (
                      <div className="w-0.5 flex-1 bg-gray-100 min-h-[20px]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900 text-sm">{activity.title}</h3>
                      <span className="text-xs text-gray-400 shrink-0">{timeAgo(activity.activity_date)}</span>
                    </div>
                    {activity.category && (
                      <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-600 mb-2">
                        {activity.category.name}
                      </span>
                    )}
                    {/* Activity images */}
                    {activity.images && activity.images.length > 0 && (
                      <div className="flex gap-2 mt-2">
                        {activity.images.slice(0, 4).map((img, idx) => (
                          <div key={img.id} className="relative w-16 h-12 rounded-lg overflow-hidden bg-gray-100">
                            <Image src={img.image_url} alt="" fill className="object-cover" />
                            {idx === 3 && activity.images!.length > 4 && (
                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs font-semibold">
                                +{activity.images!.length - 4}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            <Link
              href="/activities"
              className="inline-flex items-center gap-2 mt-6 text-blue-600 font-medium hover:gap-3 transition-all group"
            >
              View All Activities
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Why Choose Me */}
          <div>
            <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-2">Why Choose Me</p>
            <h2 className="font-display text-3xl font-bold text-gray-900 mb-8">Why Clients Work With Me</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {valueProps.map((prop, i) => {
                const Icon = PROP_ICONS[prop.icon] || Star
                return (
                  <motion.div
                    key={prop.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="p-5 rounded-2xl bg-white border border-gray-100 hover:shadow-md transition-all"
                  >
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                      style={{ backgroundColor: prop.icon_bg }}
                    >
                      <Icon className="w-5 h-5" style={{ color: prop.icon_color }} />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1.5">{prop.title}</h3>
                    <p className="text-gray-500 text-sm">{prop.description}</p>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
