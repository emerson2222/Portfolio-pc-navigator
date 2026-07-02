'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Edit, Trash2, MoreVertical, MapPin, Calendar, Eye, EyeOff } from 'lucide-react'
import { deleteActivity, updateActivity } from '@/lib/actions/index'
import { toast } from 'sonner'
import { timeAgo, formatDate } from '@/lib/utils'
import type { Activity, Category } from '@/types'

interface ActivitiesAdminProps { activities: Activity[]; total: number; page: number; categories: Category[] }

export default function ActivitiesAdmin({ activities: initialActivities, total, page, categories }: ActivitiesAdminProps) {
  const [items, setItems] = useState(initialActivities)
  const [openMenu, setOpenMenu] = useState<string | null>(null)

  async function handleDelete(id: string) {
    if (!confirm('Delete this activity?')) return
    try {
      await deleteActivity(id)
      setItems(a => a.filter(x => x.id !== id))
      toast.success('Activity deleted')
    } catch { toast.error('Failed to delete') }
  }

  async function toggleVisibility(activity: Activity) {
    const newVis = activity.visibility === 'public' ? 'private' : 'public'
    try {
      await updateActivity(activity.id, { visibility: newVis })
      setItems(a => a.map(x => x.id === activity.id ? { ...x, visibility: newVis } : x))
      toast.success(`Activity set to ${newVis}`)
    } catch { toast.error('Failed to update') }
  }

  return (
    <div className="space-y-4">
      {items.length === 0 ? (
        <div className="text-center py-20 text-gray-400 bg-white rounded-2xl border border-gray-100">
          <p className="text-5xl mb-4">📸</p>
          <p className="font-medium">No activities yet</p>
          <Link href="/dashboard/activities/new" className="text-blue-600 text-sm hover:underline">Post your first activity</Link>
        </div>
      ) : items.map(activity => (
        <div key={activity.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5">
          <div className="flex items-start gap-4">
            {/* Images preview */}
            {activity.images && activity.images.length > 0 && (
              <div className="flex gap-1.5 shrink-0">
                {activity.images.slice(0, 3).map((img, i) => (
                  <div key={img.id} className="relative w-16 h-14 rounded-xl overflow-hidden bg-gray-100">
                    <Image src={img.image_url} alt="" fill className="object-cover" />
                    {i === 2 && activity.images!.length > 3 && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs font-bold">
                        +{activity.images!.length - 3}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{activity.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {timeAgo(activity.activity_date)}
                    </span>
                    {activity.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {activity.location}
                      </span>
                    )}
                    {activity.category && (
                      <span className="px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: `${activity.category.color}15`, color: activity.category.color }}>
                        {activity.category.name}
                      </span>
                    )}
                    <span className={`px-2 py-0.5 rounded-full font-medium ${activity.visibility === 'public' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {activity.visibility}
                    </span>
                    {activity.is_featured && <span className="px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 font-medium">Featured</span>}
                  </div>
                </div>
                <div className="relative shrink-0">
                  <button onClick={() => setOpenMenu(openMenu === activity.id ? null : activity.id)} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  {openMenu === activity.id && (
                    <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl border border-gray-100 shadow-xl py-1 z-10">
                      <Link href={`/dashboard/activities/${activity.id}/edit`} className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <Edit className="w-4 h-4 text-gray-400" /> Edit
                      </Link>
                      <button onClick={() => toggleVisibility(activity)} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        {activity.visibility === 'public' ? <EyeOff className="w-4 h-4 text-gray-400" /> : <Eye className="w-4 h-4 text-gray-400" />}
                        {activity.visibility === 'public' ? 'Make Private' : 'Make Public'}
                      </button>
                      <div className="h-px bg-gray-100 my-1" />
                      <button onClick={() => handleDelete(activity.id)} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                        <Trash2 className="w-4 h-4" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
              {activity.description && (
                <p className="text-sm text-gray-500 mt-2 line-clamp-2">{activity.description}</p>
              )}
              {activity.tags && activity.tags.length > 0 && (
                <div className="flex gap-2 mt-2">
                  {activity.tags.map(tag => <span key={tag} className="text-xs text-gray-400">#{tag}</span>)}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}

      {/* Pagination */}
      {Math.ceil(total / 12) > 1 && (
        <div className="flex items-center justify-center gap-3 pt-4">
          {page > 1 && <Link href={`?page=${page - 1}`} className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 transition-colors">Previous</Link>}
          <span className="text-sm text-gray-500">Page {page} of {Math.ceil(total / 12)}</span>
          {page * 12 < total && <Link href={`?page=${page + 1}`} className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 transition-colors">Next</Link>}
        </div>
      )}
    </div>
  )
}
