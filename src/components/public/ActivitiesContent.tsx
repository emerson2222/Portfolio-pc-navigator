'use client'

import { motion } from 'framer-motion'
import Link from '@/components/shared/PortfolioLink'
import Image from 'next/image'
import { MapPin, Calendar, ArrowLeft, ArrowRight } from 'lucide-react'
import { formatDate, timeAgo } from '@/lib/utils'
import type { Activity, Category } from '@/types'

interface ActivitiesContentProps {
  activities: Activity[]
  categories: Category[]
  total: number
  page: number
  currentCategory?: string
}

export default function ActivitiesContent({ activities, categories, total, page, currentCategory }: ActivitiesContentProps) {
  const totalPages = Math.ceil(total / 10)

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-2">Activity Feed</p>
          <h1 className="font-display text-4xl font-bold text-gray-900 mb-4">What I've Been Up To</h1>
          <p className="text-gray-500">A timeline of my latest work, installations and completed services.</p>
        </div>

        {/* Category filters */}
        <div className="flex flex-wrap gap-2 justify-center mb-10">
          <Link href="/activities" className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${!currentCategory ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}>
            All Activities
          </Link>
          {categories.map(cat => (
            <Link key={cat.id} href={`/activities?category=${cat.slug}`}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${currentCategory === cat.slug ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}>
              {cat.name}
            </Link>
          ))}
        </div>

        {/* Timeline */}
        <div className="relative">
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-100" />
          <div className="space-y-6">
            {activities.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <p className="text-5xl mb-4">📸</p>
                <p>No activities found.</p>
              </div>
            ) : activities.map((activity, i) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="relative pl-20"
              >
                {/* Timeline dot */}
                <div
                  className="absolute left-5 top-5 w-6 h-6 rounded-full border-4 border-white shadow-md"
                  style={{ backgroundColor: activity.category?.color || '#2563eb' }}
                />

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                  <div className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900 text-base">{activity.title}</h3>
                        <div className="flex flex-wrap items-center gap-3 mt-1.5">
                          {activity.category && (
                            <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ backgroundColor: `${activity.category.color}15`, color: activity.category.color }}>
                              {activity.category.name}
                            </span>
                          )}
                          {activity.location && (
                            <span className="flex items-center gap-1 text-xs text-gray-400">
                              <MapPin className="w-3 h-3" /> {activity.location}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-400 flex items-center gap-1 shrink-0">
                        <Calendar className="w-3 h-3" />
                        {timeAgo(activity.activity_date)}
                      </span>
                    </div>

                    {activity.description && (
                      <p className="text-gray-600 text-sm leading-relaxed mb-4">{activity.description}</p>
                    )}

                    {/* Activity images */}
                    {activity.images && activity.images.length > 0 && (
                      <div className={`grid gap-2 ${activity.images.length === 1 ? 'grid-cols-1' : activity.images.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                        {activity.images.slice(0, 6).map((img, idx) => (
                          <div key={img.id} className={`relative rounded-xl overflow-hidden bg-gray-100 ${activity.images!.length === 1 ? 'aspect-video' : 'aspect-square'}`}>
                            <Image src={img.image_url} alt={img.caption || ''} fill className="object-cover hover:scale-105 transition-transform duration-300" />
                            {idx === 5 && activity.images!.length > 6 && (
                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-xl">
                                +{activity.images!.length - 6}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Tags */}
                    {activity.tags && activity.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
                        {activity.tags.map(tag => (
                          <span key={tag} className="text-xs text-gray-400">#{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-12">
            {page > 1 && (
              <Link href={`/activities?page=${page - 1}${currentCategory ? `&category=${currentCategory}` : ''}`}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium">
                <ArrowLeft className="w-4 h-4" /> Previous
              </Link>
            )}
            <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
            {page < totalPages && (
              <Link href={`/activities?page=${page + 1}${currentCategory ? `&category=${currentCategory}` : ''}`}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium">
                Next <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
