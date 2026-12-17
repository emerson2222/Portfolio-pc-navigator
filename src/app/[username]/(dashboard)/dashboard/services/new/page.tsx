import { requireUser } from '@/lib/auth'
import { getCategories } from '@/lib/actions/index'
import ServiceForm from '@/components/dashboard/ServiceForm'

export const metadata = { title: 'New Service - Admin' }

export default async function NewServicePage() {
  const { user } = await requireUser()
  const categories = await getCategories(user.id, 'service')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">New Service</h1>
        <p className="text-gray-500 text-sm mt-1">Add a service with its details, features, and gallery.</p>
      </div>
      <ServiceForm categories={categories} />
    </div>
  )
}
