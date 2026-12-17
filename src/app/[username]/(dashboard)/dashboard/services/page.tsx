import { requireUser } from '@/lib/auth'
import Link from '@/components/shared/PortfolioLink'
import { Plus, Edit, Trash2, Eye, Globe, PenTool, Smartphone, Camera, Monitor, Network, Star } from 'lucide-react'
import { getAllServicesAdmin } from '@/lib/actions/services'
import { getCategories } from '@/lib/actions/index'
import ServicesList from '@/components/dashboard/ServicesList'
import RouteLoadingLink from '@/components/shared/RouteLoadingLink'

export const metadata = { title: 'Services - Admin' }

export default async function ServicesAdminPage() {
  const { user } = await requireUser()
  const [services, categories] = await Promise.all([
    getAllServicesAdmin(),
    getCategories(user.id, 'service'),
  ])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Services</h1>
          <p className="text-gray-500 text-sm mt-1">{services.length} services configured</p>
        </div>
        <RouteLoadingLink
          href="/dashboard/services/new"
          ariaLabel="Add a new service"
          className="inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm shadow-md hover:shadow-lg active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4" /> Add Service
        </RouteLoadingLink>
      </div>
      <ServicesList services={services} categories={categories} />
    </div>
  )
}
