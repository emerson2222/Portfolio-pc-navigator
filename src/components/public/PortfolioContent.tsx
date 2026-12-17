'use client'

import { motion } from 'framer-motion'
import Link from '@/components/shared/PortfolioLink'
import Image from 'next/image'
import RouteLoadingLink from '@/components/shared/RouteLoadingLink'
import { ExternalLink, Calendar, ArrowRight, ArrowLeft } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import type { Project, Category } from '@/types'

interface PortfolioContentProps {
  projects: Project[]
  categories: Category[]
  total: number
  page: number
  currentCategory?: string
}

export default function PortfolioContent({ projects, categories, total, page, currentCategory }: PortfolioContentProps) {
  const totalPages = Math.ceil(total / 12)

  return (
    <div className="pt-24 pb-12 sm:pb-16 md:pt-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-2">Portfolio</p>
          <h1 className="font-display text-3xl leading-tight sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">My Work</h1>
          <p className="text-gray-500 max-w-xl mx-auto">Projects and services I've completed for clients across various industries.</p>
        </div>

        {/* Category filters */}
        <div className="-mx-4 mb-8 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mb-10 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0">
                      <Link href="/portfolio" className={`min-h-11 shrink-0 px-5 py-2.5 rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 ${!currentCategory ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}>

            All ({total})
          </Link>
          {categories.map(cat => (
            <Link
              key={cat.id}
              href={`/portfolio?category=${cat.slug}`}
              className={`min-h-11 shrink-0 px-5 py-2.5 rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 ${currentCategory === cat.slug ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        {/* Projects grid */}
        {projects.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-5xl mb-4">📁</p>
            <p className="text-lg font-medium">No projects found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <RouteLoadingLink
                  href={`/portfolio/${project.slug}`}
                  ariaLabel={`View project: ${project.title}`}
                  className="group block rounded-2xl overflow-hidden bg-white border border-gray-100 hover:shadow-xl hover:border-blue-100 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="relative h-56 bg-gray-100 overflow-hidden">
                    {project.thumbnail ? (
                      <Image src={project.thumbnail} alt={project.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                        <span className="text-6xl font-bold text-blue-200">{project.title[0]}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all">
                      <span className="inline-flex items-center gap-1.5 text-white text-sm font-medium">
                        View Project <ExternalLink className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    {project.is_featured && (
                      <div className="absolute top-3 left-3 px-2.5 py-1 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">
                        Featured
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{project.title}</h3>
                      {project.category && (
                        <span className="shrink-0 text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-medium">{project.category.name}</span>
                      )}
                    </div>
                    {project.short_description && (
                      <p className="text-sm text-gray-500 mb-3 line-clamp-2">{project.short_description}</p>
                    )}
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      {project.client && <span>{project.client}</span>}
                      {project.completion_date && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(project.completion_date, 'MMM d, yyyy')}
                        </span>
                      )}
                    </div>
                  </div>
                </RouteLoadingLink>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-3 mt-10 sm:mt-12">
            {page > 1 && (
              <Link href={`/portfolio?page=${page - 1}${currentCategory ? `&category=${currentCategory}` : ''}`}
                className="min-h-11 flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors text-sm font-medium focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20">
                <ArrowLeft className="w-4 h-4" /> Previous
              </Link>
            )}
            <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
            {page < totalPages && (
              <Link href={`/portfolio?page=${page + 1}${currentCategory ? `&category=${currentCategory}` : ''}`}
                className="min-h-11 flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors text-sm font-medium focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20">
                Next <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
