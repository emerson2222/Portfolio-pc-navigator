import { requireUser } from '@/lib/auth'
import { notFound } from 'next/navigation'
import { getActivityById, getCategories } from '@/lib/actions/index'
import ActivityForm from '@/components/dashboard/ActivityForm'

export const metadata = { title: 'Edit Activity - Admin' }

export default async function EditActivityPage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireUser()
  const { id } = await params
  const [activity, categories] = await Promise.all([getActivityById(id), getCategories(user.id, 'activity')])

  if (!activity) notFound()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Edit Activity</h1>
        <p className="text-gray-500 text-sm mt-1">Update the post, images, tags, visibility, and date.</p>
      </div>
      <ActivityForm activity={activity} categories={categories} />
    </div>
  )
}
