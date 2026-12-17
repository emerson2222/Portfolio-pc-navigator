'use client'

import { useState } from 'react'
import Link from '@/components/shared/PortfolioLink'
import { Globe, PenTool, Smartphone, Camera, Monitor, Network, Star, Edit, Trash2, Eye, MoreVertical, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react'
import { deleteService, updateService } from '@/lib/actions/services'
import RouteLoadingLink from '@/components/shared/RouteLoadingLink'
import { toast } from 'sonner'
import type { Service, Category } from '@/types'

const ICON_MAP: Record<string, any> = { globe: Globe, 'pen-tool': PenTool, smartphone: Smartphone, camera: Camera, monitor: Monitor, network: Network, star: Star }

interface ServicesListProps { services: Service[]; categories: Category[] }

export default function ServicesList({ services: initialServices, categories }: ServicesListProps) {
  const [services, setServices] = useState(initialServices)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [toggling, setToggling] = useState<string | null>(null)

  async function handleDelete(id: string) {
    if (!confirm('Delete this service?')) return
    setDeleting(id)
    try {
      await deleteService(id)
      setServices(s => s.filter(sv => sv.id !== id))
      toast.success('Service deleted')
    } catch { toast.error('Failed to delete') }
    finally { setDeleting(null) }
  }

  async function handleTogglePublish(service: Service) {
    setToggling(service.id)
    try {
      await updateService(service.id, { is_published: !service.is_published })
      setServices(s => s.map(sv => sv.id === service.id ? { ...sv, is_published: !sv.is_published } : sv))
      toast.success(service.is_published ? 'Service unpublished' : 'Service published')
    } catch { toast.error('Failed to update') }
    finally { setToggling(null) }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {services.length === 0 ? (
        <div className="col-span-full text-center py-20 text-gray-400 bg-white rounded-2xl border border-gray-100">
          <Star className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No services yet</p>
          <Link href="/dashboard/services/new" className="text-blue-600 text-sm mt-1 hover:underline">Add your first service</Link>
        </div>
      ) : services.map(service => {
        const Icon = ICON_MAP[service.icon] || Star
        return (
          <div key={service.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
            {/* Color bar */}
            <div className="h-1.5 w-full" style={{ background: `linear-gradient(to right, ${service.icon_color}, ${service.icon_color}99)` }} />
            <div className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${service.icon_color}15` }}>
                    <Icon className="w-5 h-5" style={{ color: service.icon_color }} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">{service.title}</h3>
                    {service.category && <p className="text-xs text-gray-400">{service.category.name}</p>}
                  </div>
                </div>
                <div className="relative">
                  <button type="button" onClick={() => setOpenMenu(openMenu === service.id ? null : service.id)} aria-label={`Actions for ${service.title}`} aria-expanded={openMenu === service.id} className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  {openMenu === service.id && (
                    <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl border border-gray-100 shadow-xl py-1 z-10">
                      <Link href={`/services/${service.slug}`} target="_blank" className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <Eye className="w-4 h-4 text-gray-400" /> View
                      </Link>
                      <RouteLoadingLink href={`/dashboard/services/${service.id}/edit`} ariaLabel={`Edit ${service.title}`} className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <Edit className="w-4 h-4 text-gray-400" /> Edit
                      </RouteLoadingLink>
                      <button type="button" onClick={() => handleTogglePublish(service)} disabled={toggling === service.id} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-60">
                        {toggling === service.id ? <Loader2 className="h-4 w-4 animate-spin text-gray-400" /> : service.is_published ? <ToggleRight className="w-4 h-4 text-green-500" /> : <ToggleLeft className="w-4 h-4 text-gray-400" />}
                        {toggling === service.id ? 'Updating...' : service.is_published ? 'Unpublish' : 'Publish'}
                      </button>
                      <div className="h-px bg-gray-100 my-1" />
                      <button type="button" onClick={() => handleDelete(service.id)} disabled={deleting === service.id} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-60">
                        {deleting === service.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} {deleting === service.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <p className="text-gray-500 text-xs leading-relaxed mb-4 line-clamp-2">{service.short_description}</p>

              {service.features && service.features.length > 0 && (
                <div className="space-y-1 mb-4">
                  {service.features.slice(0, 3).map(f => (
                    <div key={f.id} className="flex items-center gap-2 text-xs text-gray-600">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-400 shrink-0" />
                      {f.feature}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div>
                  {service.price && (
                    <span className="font-semibold text-blue-600 text-sm">From ${service.price}</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${service.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {service.is_published ? 'Published' : 'Draft'}
                  </span>
                  {service.is_featured && (
                    <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-yellow-100 text-yellow-700">Featured</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
