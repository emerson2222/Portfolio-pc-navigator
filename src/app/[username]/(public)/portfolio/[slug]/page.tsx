import { pageMetadata, requirePortfolio } from '@/lib/portfolio/server'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from '@/components/shared/PortfolioLink'
import { getProjectBySlug } from '@/lib/actions/projects'
import { getRelatedProjects } from '@/lib/actions/projects'
import { formatDate } from '@/lib/utils'
import { Calendar, MapPin, User, Globe, Github, ArrowLeft, Tag } from 'lucide-react'
import ProjectGallery from '@/components/public/ProjectGallery'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ username: string; slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const { id } = await requirePortfolio(params)
  const project = await getProjectBySlug(id, slug)
  if (!project) return { title: 'Not Found' }
  return pageMetadata(params, `/portfolio/${slug}`, {
    title: project.seo_title || project.title,
    description: project.seo_description || project.short_description || undefined,
    image: project.thumbnail || undefined,
  })
}

export default async function ProjectPage({ params }: { params: Promise<{ username: string; slug: string }> }) {
  const { slug } = await params
  const { id } = await requirePortfolio(params)
  const project = await getProjectBySlug(id, slug)
  if (!project) notFound()

  const related = await getRelatedProjects(id, project.id, project.category_id, 3)

  const allImages = [
    ...(project.thumbnail ? [{ id: 'thumb', image_url: project.thumbnail }] : []),
    ...(project.images || []),
  ]

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-gray-500 sm:mb-8">
          <Link href="/portfolio" className="flex items-center gap-1.5 hover:text-blue-600 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Portfolio
          </Link>
          <span>/</span>
          <span className="min-w-0 max-w-full truncate text-gray-900 font-medium">{project.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Gallery */}
            {allImages.length > 0 && <ProjectGallery images={allImages} title={project.title} />}

            {/* Description */}
            {project.description && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="font-semibold text-gray-900 text-lg mb-4">About This Project</h2>
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{project.description}</p>
              </div>
            )}

            {/* Technologies */}
            {project.technologies && project.technologies.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="font-semibold text-gray-900 text-lg mb-4">Technologies Used</h2>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map(t => (
                    <span key={t.id} className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-sm font-medium border border-blue-100">
                      {t.technology_name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Project info */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h1 className="font-display text-xl font-bold text-gray-900 mb-2">{project.title}</h1>
              {project.short_description && <p className="text-gray-500 text-sm mb-4">{project.short_description}</p>}
              {project.category && (
                <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium mb-5">
                  {project.category.name}
                </span>
              )}

              <div className="space-y-3 border-t border-gray-100 pt-4">
                {project.client && (
                  <div className="flex items-center gap-3 text-sm">
                    <User className="w-4 h-4 text-gray-400 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400">Client</p>
                      <p className="font-medium text-gray-900">{project.client}</p>
                    </div>
                  </div>
                )}
                {project.completion_date && (
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400">Completed</p>
                      <p className="font-medium text-gray-900">{formatDate(project.completion_date, 'MMMM d, yyyy')}</p>
                    </div>
                  </div>
                )}
                {project.location && (
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400">Location</p>
                      <p className="font-medium text-gray-900">{project.location}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* CTA */}
              <div className="space-y-2 mt-5">
                {project.live_url && (
                  <a href={project.live_url} target="_blank" rel="noopener noreferrer"
                    className="flex min-h-11 items-center justify-center gap-2 w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30">
                    <Globe className="w-4 h-4" /> View Live Project
                  </a>
                )}
                {project.github_url && (
                  <a href={project.github_url} target="_blank" rel="noopener noreferrer"
                    className="flex min-h-11 items-center justify-center gap-2 w-full py-3 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20">
                    <Github className="w-4 h-4" /> View on GitHub
                  </a>
                )}
                <Link href="/contact"
                  className="flex min-h-11 items-center justify-center gap-2 w-full py-3 rounded-xl bg-gray-50 text-gray-700 text-sm font-medium hover:bg-gray-100 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20">
                  Request Similar Project
                </Link>
              </div>
            </div>

            {/* Tags */}
            {project.tags && project.tags.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h3 className="font-medium text-gray-900 text-sm mb-3 flex items-center gap-2"><Tag className="w-4 h-4" />Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map(t => (
                    <span key={t.id} className="px-3 py-1 bg-gray-50 text-gray-600 rounded-lg text-xs border border-gray-200">#{t.tag}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related projects */}
        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-bold text-gray-900 mb-6">Related Projects</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map(p => (
                <Link key={p.id} href={`/portfolio/${p.slug}`} className="group block rounded-2xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all">
                  <div className="h-44 relative bg-gray-100">
                    {p.thumbnail ? (
                      <Image src={p.thumbnail} alt={p.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                        <span className="text-4xl font-bold text-blue-200">{p.title[0]}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4 bg-white">
                    <h3 className="font-semibold text-gray-900 text-sm group-hover:text-blue-600 transition-colors">{p.title}</h3>
                    <p className="text-xs text-gray-400 mt-1">{p.short_description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
