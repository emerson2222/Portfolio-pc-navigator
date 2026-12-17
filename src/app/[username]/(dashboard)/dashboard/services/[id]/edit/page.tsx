import { requireUser } from '@/lib/auth'
import { notFound } from 'next/navigation'
import { getCategories } from '@/lib/actions/index'
import { getServiceById } from '@/lib/actions/services'
import ServiceForm from '@/components/dashboard/ServiceForm'

export const metadata = { title: 'Edit Service - Admin' }

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireUser()
  const { id } = await params
  const [service, categories] = await Promise.all([getServiceById(id), getCategories(user.id, 'service')])

  if (!service) notFound()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Edit Service</h1>
        <p className="text-gray-500 text-sm mt-1">Update the service and everything visitors see on its page.</p>
      </div>
      <ServiceForm service={service} categories={categories} />
    </div>
  )
}
