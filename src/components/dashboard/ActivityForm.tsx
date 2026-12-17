'use client'

import { usePortfolioPath } from '@/components/shared/PortfolioContext'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Save, Upload, X, Plus, Loader2 } from 'lucide-react'
import { createActivity, updateActivity, getCategories } from '@/lib/actions/index'
import { slugify } from '@/lib/utils'
import type { Activity, Category } from '@/types'

interface ActivityFormProps { activity?: Activity; categories: Category[] }

export default function ActivityForm({ activity, categories }: ActivityFormProps) {
  const router = useRouter()
  const path = usePortfolioPath()
  const [loading, setLoading] = useState(false)
  const [imageUrls, setImageUrls] = useState<string[]>(activity?.images?.map(i => i.image_url) ?? [])
  const [imageInput, setImageInput] = useState('')
  const [tags, setTags] = useState<string[]>(activity?.tags ?? [])
  const [tagInput, setTagInput] = useState('')

  const { register, handleSubmit } = useForm({
    defaultValues: {
      title: activity?.title ?? '',
      description: activity?.description ?? '',
      category_id: activity?.category_id ?? '',
      activity_date: activity?.activity_date?.slice(0, 16) ?? new Date().toISOString().slice(0, 16),
      location: activity?.location ?? '',
      video_url: activity?.video_url ?? '',
      visibility: activity?.visibility ?? 'public',
      is_featured: activity?.is_featured ?? false,
    }
  })

  const onSubmit = async (data: any) => {
    setLoading(true)
    try {
      const payload = { ...data, tags, category_id: data.category_id || null }
      if (activity) {
        await updateActivity(activity.id, payload, imageUrls)
        toast.success('Activity updated!')
      } else {
        await createActivity(payload, imageUrls)
        toast.success('Activity created!')
      }
      router.push(path('/dashboard/activities'))
    } catch (err: any) {
      toast.error(err.message || 'Failed to save')
    } finally {
      setLoading(false)
    }
  }

  const addImage = () => {
    if (imageInput.trim() && !imageUrls.includes(imageInput.trim())) {
      setImageUrls([...imageUrls, imageInput.trim()])
      setImageInput('')
    }
  }

  const addTag = () => {
    const tag = tagInput.trim().replace(/^#/, '')
    if (tag && !tags.includes(tag)) { setTags([...tags, tag]); setTagInput('') }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-3xl">
              <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-6 space-y-5">

        <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Activity Details</h3>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
          <input {...register('title', { required: true })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300" placeholder="e.g. Installed 8 CCTV Cameras at ABC Office" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
          <textarea {...register('description')} rows={4} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 resize-none" placeholder="Describe what you did..." />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
            <select {...register('category_id')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300 bg-white">
              <option value="">Select category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Date & Time</label>
            <input type="datetime-local" {...register('activity_date')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Location</label>
            <input {...register('location')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" placeholder="e.g. Kigali, Rwanda" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Visibility</label>
            <select {...register('visibility')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300 bg-white">
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Video URL</label>
          <input {...register('video_url')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" placeholder="YouTube or Vimeo URL" />
        </div>

        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" {...register('is_featured')} className="w-4 h-4 rounded text-blue-600" />
          <span className="text-sm text-gray-700">Featured activity</span>
        </label>
      </div>

      {/* Images */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-6 space-y-4">
        <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Images</h3>
        <div className="flex gap-2">
          <input value={imageInput} onChange={e => setImageInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addImage())}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" placeholder="Paste image URL..." />
          <button type="button" onClick={addImage} aria-label="Add activity image" className="min-h-11 min-w-11 px-4 py-2.5 bg-blue-50 text-blue-600 rounded-xl text-sm font-medium hover:bg-blue-100 transition-colors">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        {imageUrls.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {imageUrls.map((url, i) => (
              <div key={i} className="relative group rounded-xl overflow-hidden aspect-square bg-gray-100">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => setImageUrls(imageUrls.filter((_, idx) => idx !== i))}
                  aria-label={`Remove activity image ${i + 1}`}
                  className="absolute top-1 right-1 min-h-9 min-w-9 bg-red-500 text-white rounded-full flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tags */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-6 space-y-4">
        <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Tags</h3>
        <div className="flex gap-2">
          <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" placeholder="Add a tag..." />
          <button type="button" onClick={addTag} aria-label="Add activity tag" className="min-h-11 min-w-11 px-4 py-2.5 bg-blue-50 text-blue-600 rounded-xl text-sm font-medium hover:bg-blue-100 transition-colors">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map(tag => (
            <span key={tag} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm">
              #{tag}
              <button type="button" onClick={() => setTags(tags.filter(t => t !== tag))} aria-label={`Remove ${tag}`} className="min-h-7 min-w-7"><X className="w-3 h-3 hover:text-red-500" /></button>
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
        <button type="submit" disabled={loading} className="inline-flex min-h-11 items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-md hover:shadow-lg active:scale-[0.98] transition-all disabled:opacity-60">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {loading ? 'Saving activity...' : activity ? 'Update Activity' : 'Post Activity'}
        </button>
        <button type="button" onClick={() => router.push(path('/dashboard/activities'))} className="min-h-11 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors">Cancel</button>
      </div>
    </form>
  )
}
