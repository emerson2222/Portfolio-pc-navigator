import { requireUser } from '@/lib/auth'
import { getCategories } from '@/lib/actions/index'
import ActivityForm from '@/components/dashboard/ActivityForm'

export const metadata = { title: 'Add Activity - Admin' }

export default async function NewActivityPage() {
  const { user } = await requireUser()
  const categories = await getCategories(user.id, 'activity')
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Add Activity</h1>
        <p className="text-gray-500 text-sm mt-1">Share what you've been working on.</p>
      </div>
      <ActivityForm categories={categories} />
    </div>
  )
}
