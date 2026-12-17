'use client'

import { usePortfolioPath } from '@/components/shared/PortfolioContext'

import { useState, useTransition } from 'react'
import Link from '@/components/shared/PortfolioLink'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { MoreVertical, Edit, Trash2, Eye, Star, ExternalLink, Search, Filter, Loader2 } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { deleteProject, updateProject } from '@/lib/actions/projects'
import RouteLoadingLink from '@/components/shared/RouteLoadingLink'
import { toast } from 'sonner'
import type { Project, Category } from '@/types'

const STATUS_COLORS: Record<string, string> = {
  published: 'bg-green-100 text-green-700',
  draft: 'bg-yellow-100 text-yellow-700',
  archived: 'bg-red-100 text-red-600',
}

interface ProjectsTableProps {
  projects: Project[]
  total: number
  page: number
  categories: Category[]
}

export default function ProjectsTable({ projects, total, page, categories }: ProjectsTableProps) {
  const router = useRouter()
  const path = usePortfolioPath()
  const searchParams = useSearchParams()
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [toggling, setToggling] = useState<string | null>(null)
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [isFiltering, startFilterTransition] = useTransition()

  function applyFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    params.delete('page')
    startFilterTransition(() => router.push(path(`/dashboard/portfolio?${params.toString()}`)))
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this project? This cannot be undone.')) return
    setDeleting(id)
    try {
      await deleteProject(id)
      toast.success('Project deleted')
      router.refresh()
    } catch {
      toast.error('Failed to delete')
    } finally {
      setDeleting(null)
    }
  }

  async function handleToggleFeatured(project: Project) {
    setToggling(project.id)
    try {
      await updateProject(project.id, { is_featured: !project.is_featured })
      toast.success(project.is_featured ? 'Removed from featured' : 'Added to featured')
      router.refresh()
    } catch {
      toast.error('Failed to update')
    } finally {
      setToggling(null)
    }
  }

  return (
    <>
      {/* Filters bar */}
      <div className="relative flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row" aria-busy={isFiltering}>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={event => setSearch(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') applyFilter('search', search.trim()) }} disabled={isFiltering} placeholder="Search projects, then press Enter..." className="w-full min-h-11 pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 disabled:bg-gray-50" />
        </div>
        <select value={searchParams.get('status') || ''} onChange={event => applyFilter('status', event.target.value)} disabled={isFiltering} className="min-h-11 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 focus:outline-none focus:border-blue-300 disabled:bg-gray-50">
          <option value="">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
        <select value={searchParams.get('category') || ''} onChange={event => applyFilter('category', event.target.value)} disabled={isFiltering} className="min-h-11 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 focus:outline-none focus:border-blue-300 disabled:bg-gray-50">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        {isFiltering && <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-xl bg-white/75 text-sm font-medium text-blue-700 backdrop-blur-sm"><Loader2 className="h-4 w-4 animate-spin" /> Applying filters…</div>}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead>
            <tr className="text-xs text-gray-400 border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 font-medium">Project</th>
              <th className="text-left px-4 py-3 font-medium">Category</th>
              <th className="text-left px-4 py-3 font-medium">Client</th>
              <th className="text-left px-4 py-3 font-medium">Date</th>
              <th className="text-left px-4 py-3 font-medium">Views</th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {projects.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-16 text-center text-gray-400">
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-4xl">📁</span>
                    <p className="font-medium">No projects yet</p>
                    <RouteLoadingLink href="/dashboard/portfolio/new" ariaLabel="Add your first project" className="text-blue-600 text-sm hover:underline">Add your first project</RouteLoadingLink>
                  </div>
                </td>
              </tr>
            ) : projects.map((project) => (
              <tr key={project.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-9 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                      {project.thumbnail ? (
                        <Image src={project.thumbnail} alt={project.title} width={48} height={36} className="object-cover w-full h-full" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center text-xs font-bold text-blue-400">
                          {project.title[0]}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 max-w-[160px] truncate">{project.title}</p>
                      {project.is_featured && (
                        <span className="text-xs text-amber-600 flex items-center gap-0.5">
                          <Star className="w-3 h-3 fill-amber-400" /> Featured
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg font-medium">
                    {project.category?.name || '—'}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-sm text-gray-500">{project.client || '—'}</td>
                <td className="px-4 py-3.5 text-xs text-gray-500">
                  {project.completion_date ? formatDate(project.completion_date, 'MMM d, yyyy') : '—'}
                </td>
                <td className="px-4 py-3.5 text-sm text-gray-700 font-medium">{project.view_count}</td>
                <td className="px-4 py-3.5">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${STATUS_COLORS[project.status]}`}>
                    {project.status}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setOpenMenu(openMenu === project.id ? null : project.id)}
                      aria-label={`Actions for ${project.title}`}
                      aria-expanded={openMenu === project.id}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                    {openMenu === project.id && (
                      <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl border border-gray-100 shadow-xl py-1 z-10">
                        <Link href={`/portfolio/${project.slug}`} target="_blank" className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                          <Eye className="w-4 h-4 text-gray-400" /> View
                        </Link>
                        <RouteLoadingLink href={`/dashboard/portfolio/${project.id}/edit`} className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" ariaLabel={`Edit ${project.title}`}>
                          <Edit className="w-4 h-4 text-gray-400" /> Edit
                        </RouteLoadingLink>
                        <button
                          onClick={() => handleToggleFeatured(project)}
                          disabled={toggling === project.id}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                        >
                          {toggling === project.id ? <Loader2 className="w-4 h-4 text-gray-400 animate-spin" /> : <Star className="w-4 h-4 text-gray-400" />}
                          {toggling === project.id ? 'Updating...' : project.is_featured ? 'Unfeature' : 'Feature'}
                        </button>
                        <div className="h-px bg-gray-100 my-1" />
                        <button
                          onClick={() => handleDelete(project.id)}
                          disabled={deleting === project.id}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-60"
                        >
                          {deleting === project.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                          {deleting === project.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {total > 15 && (
        <div className="flex flex-col gap-3 px-5 py-4 border-t border-gray-100 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">
          <p>Showing {((page - 1) * 15) + 1}–{Math.min(page * 15, total)} of {total}</p>
          <div className="flex gap-2">
            {page > 1 && (
              <RouteLoadingLink href={`?page=${page - 1}`} ariaLabel="Go to previous portfolio page" className="min-h-11 flex items-center px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Previous</RouteLoadingLink>
            )}
            {page * 15 < total && (
              <RouteLoadingLink href={`?page=${page + 1}`} ariaLabel="Go to next portfolio page" className="min-h-11 flex items-center px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Next</RouteLoadingLink>
            )}
          </div>
        </div>
      )}
    </>
  )
}
