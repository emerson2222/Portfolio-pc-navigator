import { requireUser } from '@/lib/auth'
import Link from '@/components/shared/PortfolioLink'
import { Plus } from 'lucide-react'
import { getActivities, getCategories } from '@/lib/actions/index'
import ActivitiesAdmin from '@/components/dashboard/ActivitiesAdmin'
import RouteLoadingLink from '@/components/shared/RouteLoadingLink'

export const metadata = { title: 'Activities - Admin' }

export default async function ActivitiesAdminPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { user } = await requireUser()
  const params = await searchParams
  const page = Number(params.page) || 1
  const [{ data: activities, count }, categories] = await Promise.all([
    getActivities(user.id, { page, limit: 12 }),
    getCategories(user.id, 'activity'),
  ])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Activities</h1>
          <p className="text-gray-500 text-sm mt-1">{count} activities posted</p>
        </div>
        <RouteLoadingLink href="/dashboard/activities/new" ariaLabel="Add a new activity" className="inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm shadow-md hover:shadow-lg active:scale-[0.98] transition-all">
          <Plus className="w-4 h-4" /> Add Activity
        </RouteLoadingLink>
      </div>
      <ActivitiesAdmin activities={activities} total={count} page={page} categories={categories} />
    </div>
  )
}
