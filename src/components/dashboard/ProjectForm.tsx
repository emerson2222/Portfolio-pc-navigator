'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Save, X, Upload, Plus, Trash2, Globe, Github } from 'lucide-react'
import { createProject, updateProject } from '@/lib/actions/projects'
import { slugify } from '@/lib/utils'
import MediaPickerModal from './MediaPickerModal'
import type { Project, Category } from '@/types'

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  slug: z.string().min(1, 'Slug is required'),
  short_description: z.string().optional(),
  description: z.string().optional(),
  client: z.string().optional(),
  category_id: z.string().optional(),
  location: z.string().optional(),
  completion_date: z.string().optional(),
  price: z.string().optional(),
  currency: z.string().default('USD'),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  is_featured: z.boolean().default(false),
  github_url: z.string().optional(),
  live_url: z.string().optional(),
  video_url: z.string().optional(),
  thumbnail: z.string().optional(),
  seo_title: z.string().optional(),
  seo_description: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface ProjectFormProps {
  project?: Project
  categories: Category[]
}

export default function ProjectForm({ project, categories }: ProjectFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [technologies, setTechnologies] = useState<string[]>(
    project?.technologies?.map(t => t.technology_name || '') ?? []
  )
  const [techInput, setTechInput] = useState('')
  const [showMediaPicker, setShowMediaPicker] = useState(false)
  const [mediaTarget, setMediaTarget] = useState<'thumbnail' | null>(null)
  const [activeTab, setActiveTab] = useState<'basic' | 'details' | 'seo'>('basic')

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: project?.title ?? '',
      slug: project?.slug ?? '',
      short_description: project?.short_description ?? '',
      description: project?.description ?? '',
      client: project?.client ?? '',
      category_id: project?.category_id ?? '',
      location: project?.location ?? '',
      completion_date: project?.completion_date ?? '',
      price: project?.price?.toString() ?? '',
      currency: project?.currency ?? 'USD',
      status: project?.status ?? 'draft',
      is_featured: project?.is_featured ?? false,
      github_url: project?.github_url ?? '',
      live_url: project?.live_url ?? '',
      video_url: project?.video_url ?? '',
      thumbnail: project?.thumbnail ?? '',
      seo_title: project?.seo_title ?? '',
      seo_description: project?.seo_description ?? '',
    },
  })

  const title = watch('title')
  const thumbnail = watch('thumbnail')

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const payload = {
        ...data,
        price: data.price ? parseFloat(data.price) : null,
        technologies: technologies.map(t => ({ technology_name: t })),
      }
      if (project) {
        await updateProject(project.id, payload as any)
        toast.success('Project updated!')
      } else {
        const formData = new FormData()
        Object.entries(payload).forEach(([k, v]) => {
          if (v !== undefined && v !== null) formData.append(k, String(v))
        })
        await createProject(formData)
        toast.success('Project created!')
      }
      router.push('/dashboard/portfolio')
    } catch (err: any) {
      toast.error(err.message || 'Failed to save project')
    } finally {
      setLoading(false)
    }
  }

  const addTech = () => {
    if (techInput.trim() && !technologies.includes(techInput.trim())) {
      setTechnologies([...technologies, techInput.trim()])
      setTechInput('')
    }
  }

  const TABS = ['basic', 'details', 'seo'] as const

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Tab navigation */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {TABS.map(tab => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Basic Tab */}
      {activeTab === 'basic' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
              <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Project Info</h3>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
                <input
                  {...register('title')}
                  onChange={e => {
                    register('title').onChange(e)
                    if (!project) setValue('slug', slugify(e.target.value))
                  }}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300"
                  placeholder="e.g. School Management System"
                />
                {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Slug *</label>
                <div className="flex">
                  <span className="px-3 py-2.5 bg-gray-50 border border-r-0 border-gray-200 rounded-l-xl text-sm text-gray-400">/portfolio/</span>
                  <input
                    {...register('slug')}
                    className="flex-1 px-4 py-2.5 border border-gray-200 rounded-r-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Short Description</label>
                <input
                  {...register('short_description')}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300"
                  placeholder="Brief one-liner for cards"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Description</label>
                <textarea
                  {...register('description')}
                  rows={5}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 resize-none"
                  placeholder="Detailed project description..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Client</label>
                  <input {...register('client')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300" placeholder="Client name" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
                  <select {...register('category_id')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 bg-white">
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Completion Date</label>
                  <input type="date" {...register('completion_date')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Location</label>
                  <input {...register('location')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300" placeholder="Kigali, Rwanda" />
                </div>
              </div>

              {/* Technologies */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Technologies</label>
                <div className="flex gap-2 mb-2">
                  <input
                    value={techInput}
                    onChange={e => setTechInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTech())}
                    className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300"
                    placeholder="e.g. React, Next.js..."
                  />
                  <button type="button" onClick={addTech} className="px-4 py-2.5 bg-blue-50 text-blue-600 rounded-xl text-sm font-medium hover:bg-blue-100 transition-colors">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {technologies.map(tech => (
                    <span key={tech} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm">
                      {tech}
                      <button type="button" onClick={() => setTechnologies(technologies.filter(t => t !== tech))}>
                        <X className="w-3 h-3 hover:text-red-500" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* URLs */}
              <div className="grid grid-cols-1 gap-3">
                <div className="flex gap-2">
                  <Globe className="w-5 h-5 text-gray-400 mt-2.5 shrink-0" />
                  <input {...register('live_url')} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300" placeholder="Live URL" />
                </div>
                <div className="flex gap-2">
                  <Github className="w-5 h-5 text-gray-400 mt-2.5 shrink-0" />
                  <input {...register('github_url')} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300" placeholder="GitHub URL" />
                </div>
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="space-y-5">
            {/* Publish settings */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
              <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Publish</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
                <select {...register('status')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 bg-white">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" {...register('is_featured')} className="w-4 h-4 rounded text-blue-600" />
                <span className="text-sm text-gray-700">Featured project</span>
              </label>
            </div>

            {/* Thumbnail */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3 mb-4">Thumbnail</h3>
              {thumbnail ? (
                <div className="relative rounded-xl overflow-hidden aspect-video bg-gray-100 mb-3">
                  <img src={thumbnail} alt="Thumbnail" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setValue('thumbnail', '')}
                    className="absolute top-2 right-2 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => { setMediaTarget('thumbnail'); setShowMediaPicker(true) }}
                  className="w-full aspect-video border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-blue-300 hover:bg-blue-50 transition-all"
                >
                  <Upload className="w-5 h-5 text-gray-400" />
                  <span className="text-sm text-gray-500">Upload thumbnail</span>
                </button>
              )}
              <input type="text" {...register('thumbnail')} placeholder="Or paste image URL" className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-blue-300 mt-2" />
            </div>

            {/* Price */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
              <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Pricing</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Price</label>
                  <input type="number" {...register('price')} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" placeholder="0" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Currency</label>
                  <select {...register('currency')} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300 bg-white">
                    <option>USD</option><option>EUR</option><option>RWF</option><option>GBP</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SEO Tab */}
      {activeTab === 'seo' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5 max-w-2xl">
          <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">SEO Settings</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">SEO Title</label>
            <input {...register('seo_title')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300" placeholder="SEO optimized title..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Meta Description</label>
            <textarea {...register('seo_description')} rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 resize-none" placeholder="Brief description for search engines..." />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-md hover:shadow-lg transition-all disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {loading ? 'Saving...' : project ? 'Update Project' : 'Create Project'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/dashboard/portfolio')}
          className="px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>

      {showMediaPicker && (
        <MediaPickerModal
          onSelect={(url) => {
            if (mediaTarget === 'thumbnail') setValue('thumbnail', url)
            setShowMediaPicker(false)
            setMediaTarget(null)
          }}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </form>
  )
}
