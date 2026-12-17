import { requireUser } from '@/lib/auth'
import Link from '@/components/shared/PortfolioLink'
import { Plus } from 'lucide-react'
import { getProjects } from '@/lib/actions/projects'
import { getCategories } from '@/lib/actions/index'
import ProjectsTable from '@/components/dashboard/ProjectsTable'
import RouteLoadingLink from '@/components/shared/RouteLoadingLink'

export const metadata = { title: 'Portfolio - Admin' }

export default async function PortfolioAdminPage({
  searchParams
}: {
      searchParams: Promise<{ page?: string; status?: string; search?: string; category?: string }>

}) {
  const { user } = await requireUser()
  const params = await searchParams
  const page = Number(params.page) || 1
  const status = params.status || ''
  const search = params.search || ''
  const category = params.category || ''

  const [{ data: projects, count }, categories] = await Promise.all([
    getProjects(user.id, { status: status || undefined, category: category || undefined, limit: 15, page, search }),
    getCategories(user.id, 'project'),
  ])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Portfolio</h1>
          <p className="text-gray-500 text-sm mt-1">{count} projects total</p>
        </div>
        <RouteLoadingLink
          href="/dashboard/portfolio/new"
          ariaLabel="Add a new project"
          className="inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm shadow-md hover:shadow-lg active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4" /> Add Project
        </RouteLoadingLink>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <ProjectsTable projects={projects} total={count} page={page} categories={categories} />
      </div>
    </div>
  )
}
