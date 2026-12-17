'use client'

import { usePortfolioPath } from '@/components/shared/PortfolioContext'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Save, X, Upload, Plus, Globe, Github, Video, Loader2 } from 'lucide-react'
import { createProject, updateProject } from '@/lib/actions/projects'
import { slugify } from '@/lib/utils'
import MediaPickerModal from './MediaPickerModal'
import type { Category, Project } from '@/types'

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
  currency: z.string(),
  status: z.enum(['draft', 'published', 'archived']),
  is_featured: z.boolean(),
  github_url: z.string().optional(),
  live_url: z.string().optional(),
  video_url: z.string().optional(),
  thumbnail: z.string().optional(),
  seo_title: z.string().optional(),
  seo_description: z.string().optional(),
})

type FormData = z.infer<typeof schema>
interface ProjectFormProps { project?: Project; categories: Category[] }

const inputClass = 'w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300'

export default function ProjectForm({ project, categories }: ProjectFormProps) {
  const router = useRouter()
  const path = usePortfolioPath()
  const [loading, setLoading] = useState(false)
  const [technologies, setTechnologies] = useState<string[]>(project?.technologies?.map(item => item.technology_name || '').filter(Boolean) ?? [])
  const [tags, setTags] = useState<string[]>(project?.tags?.map(item => item.tag).filter(Boolean) ?? [])
  const [images, setImages] = useState<string[]>(project?.images?.sort((a, b) => a.sort_order - b.sort_order).map(item => item.image_url) ?? [])
  const [techInput, setTechInput] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [imageInput, setImageInput] = useState('')
  const [showMediaPicker, setShowMediaPicker] = useState(false)
  const [mediaTarget, setMediaTarget] = useState<'thumbnail' | 'gallery'>('gallery')
  const [activeTab, setActiveTab] = useState<'basic' | 'media' | 'seo'>('basic')

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: project?.title ?? '', slug: project?.slug ?? '',
      short_description: project?.short_description ?? '', description: project?.description ?? '',
      client: project?.client ?? '', category_id: project?.category_id ?? '', location: project?.location ?? '',
      completion_date: project?.completion_date ?? '', price: project?.price?.toString() ?? '', currency: project?.currency ?? 'USD',
      status: project?.status ?? 'draft', is_featured: project?.is_featured ?? false,
      github_url: project?.github_url ?? '', live_url: project?.live_url ?? '', video_url: project?.video_url ?? '',
      thumbnail: project?.thumbnail ?? '', seo_title: project?.seo_title ?? '', seo_description: project?.seo_description ?? '',
    },
  })
  const title = watch('title')
  const thumbnail = watch('thumbnail')

  const addUnique = (value: string, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    const normalized = value.trim()
    if (normalized) setter(current => current.includes(normalized) ? current : [...current, normalized])
  }

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const common = {
        ...data,
        price: data.price ? Number(data.price) : null,
        category_id: data.category_id || null,
        technologies: technologies.map(technology_name => ({ technology_name })),
        tags: tags.map(tag => ({ tag })),
        images: images.map((image_url, sort_order) => ({ image_url, sort_order, is_cover: sort_order === 0, caption: null })),
      }
      if (project) {
        await updateProject(project.id, common as any)
        toast.success('Project updated')
      } else {
        const formData = new FormData()
        Object.entries(data).forEach(([key, value]) => { if (value !== undefined && value !== null) formData.append(key, String(value)) })
        formData.set('price', data.price || '')
        formData.set('category_id', data.category_id || '')
        formData.set('technologies', JSON.stringify(technologies))
        formData.set('tags', JSON.stringify(tags))
        formData.set('images', JSON.stringify(images.map((image_url, sort_order) => ({ image_url, sort_order, is_cover: sort_order === 0 }))))
        await createProject(formData)
        toast.success('Project created')
      }
      router.push(path('/dashboard/portfolio'))
      router.refresh()
    } catch (error: any) {
      toast.error(error?.message || 'Could not save project')
    } finally {
      setLoading(false)
    }
  }

  const addImageFromInput = () => { addUnique(imageInput, setImages); setImageInput('') }
  const addTech = () => { addUnique(techInput, setTechnologies); setTechInput('') }
  const addTag = () => { addUnique(tagInput.replace(/^#/, ''), setTags); setTagInput('') }
  const openPicker = (target: 'thumbnail' | 'gallery') => { setMediaTarget(target); setShowMediaPicker(true) }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-6xl">
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {(['basic', 'media', 'seo'] as const).map(tab => <button type="button" key={tab} onClick={() => setActiveTab(tab)} className={`px-5 py-2 rounded-lg text-sm font-medium capitalize ${activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>{tab}</button>)}
      </div>

      {activeTab === 'basic' && <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
          <h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Project information</h2>
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label><input {...register('title')} onChange={event => { register('title').onChange(event); if (!project) setValue('slug', slugify(event.target.value)) }} className={inputClass} placeholder="School Management System" />{errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}</div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Slug *</label><input {...register('slug')} className={`${inputClass} font-mono`} placeholder="school-management-system" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Short description</label><input {...register('short_description')} className={inputClass} placeholder="One-line summary for project cards" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Full description</label><textarea {...register('description')} rows={8} className={`${inputClass} resize-none`} placeholder="Describe the client problem, the work completed, and the result..." /></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-gray-700 mb-1.5">Client</label><input {...register('client')} className={inputClass} placeholder="Client or company" /></div><div><label className="block text-sm font-medium text-gray-700 mb-1.5">Location</label><input {...register('location')} className={inputClass} placeholder="Kigali, Rwanda" /></div></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label><select {...register('category_id')} className={`${inputClass} bg-white`}><option value="">No category</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div><div><label className="block text-sm font-medium text-gray-700 mb-1.5">Completion date</label><input type="date" {...register('completion_date')} className={inputClass} /></div></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Technologies</label><div className="flex gap-2"><input value={techInput} onChange={event => setTechInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addTech() } }} className={inputClass} placeholder="React, Next.js, Supabase" /><button type="button" onClick={addTech} className="px-4 rounded-xl bg-blue-50 text-blue-600"><Plus className="w-4 h-4" /></button></div><div className="flex flex-wrap gap-2 mt-3">{technologies.map(technology => <span key={technology} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm">{technology}<button type="button" onClick={() => setTechnologies(current => current.filter(item => item !== technology))}><X className="w-3 h-3" /></button></span>)}</div></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Tags</label><div className="flex gap-2"><input value={tagInput} onChange={event => setTagInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addTag() } }} className={inputClass} placeholder="web, education, ecommerce" /><button type="button" onClick={addTag} className="px-4 rounded-xl bg-blue-50 text-blue-600"><Plus className="w-4 h-4" /></button></div><div className="flex flex-wrap gap-2 mt-3">{tags.map(tag => <span key={tag} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg text-sm">#{tag}<button type="button" onClick={() => setTags(current => current.filter(item => item !== tag))}><X className="w-3 h-3" /></button></span>)}</div></div>
        </section>
        <aside className="space-y-5">
          <section className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4"><h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Publish</h2><div><label className="block text-xs text-gray-500 mb-1">Status</label><select {...register('status')} className={`${inputClass} bg-white`}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></div><label className="flex items-center gap-3 text-sm text-gray-700"><input type="checkbox" {...register('is_featured')} className="w-4 h-4 rounded text-blue-600" /> Featured project</label></section>
          <section className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4"><h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Pricing</h2><div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-500 mb-1">Price</label><input type="number" step="0.01" {...register('price')} className={inputClass} placeholder="0" /></div><div><label className="block text-xs text-gray-500 mb-1">Currency</label><select {...register('currency')} className={`${inputClass} bg-white`}><option>USD</option><option>RWF</option><option>EUR</option><option>GBP</option></select></div></div></section>
          <section className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3"><h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Project links</h2><div className="flex gap-2 items-center"><Globe className="w-4 h-4 text-gray-400" /><input {...register('live_url')} className={inputClass} placeholder="Live website URL" /></div><div className="flex gap-2 items-center"><Github className="w-4 h-4 text-gray-400" /><input {...register('github_url')} className={inputClass} placeholder="GitHub repository URL" /></div><div className="flex gap-2 items-center"><Video className="w-4 h-4 text-gray-400" /><input {...register('video_url')} className={inputClass} placeholder="Video/demo URL" /></div></section>
        </aside>
      </div>}

      {activeTab === 'media' && <div className="space-y-6"><section className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4"><h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Thumbnail</h2>{thumbnail ? <div className="relative max-w-md aspect-video rounded-xl overflow-hidden bg-gray-100"><img src={thumbnail} alt="Project thumbnail" className="w-full h-full object-cover" /><button type="button" onClick={() => setValue('thumbnail', '')} className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center"><X className="w-4 h-4" /></button></div> : <button type="button" onClick={() => openPicker('thumbnail')} className="w-full max-w-md aspect-video border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-blue-300"><Upload className="w-6 h-6 mb-2" /><span className="text-sm">Choose from media library</span></button>}<input {...register('thumbnail')} className={inputClass} placeholder="Or paste thumbnail URL" /></section>
        <section className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4"><div className="flex items-center justify-between border-b border-gray-100 pb-3"><h2 className="font-semibold text-gray-900">Project gallery</h2><span className="text-xs text-gray-400">{images.length} images</span></div><div className="flex flex-col sm:flex-row gap-2"><input value={imageInput} onChange={event => setImageInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addImageFromInput() } }} className={inputClass} placeholder="Paste an image URL" /><button type="button" onClick={addImageFromInput} className="px-4 py-2 rounded-xl bg-blue-50 text-blue-600"><Plus className="w-4 h-4" /></button><button type="button" onClick={() => openPicker('gallery')} className="inline-flex items-center justify-center gap-2 px-4 rounded-xl border border-gray-200 text-gray-600"><Upload className="w-4 h-4" />Media library</button></div>{images.length ? <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">{images.map((url, index) => <div key={`${url}-${index}`} className="relative group aspect-square rounded-xl overflow-hidden bg-gray-100"><img src={url} alt={`Project image ${index + 1}`} className="w-full h-full object-cover" /><span className="absolute bottom-1 left-1 text-[10px] rounded bg-black/60 text-white px-1.5 py-0.5">{index === 0 ? 'Cover' : index + 1}</span><button type="button" onClick={() => setImages(current => current.filter((_, itemIndex) => itemIndex !== index))} className="absolute top-1 right-1 w-7 h-7 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100"><X className="w-3.5 h-3.5" /></button></div>)}</div> : <p className="text-sm text-gray-400 text-center py-10">Add as many project images as you need. The first image becomes the cover.</p>}</section></div>}

      {activeTab === 'seo' && <section className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5 max-w-2xl"><h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">SEO settings</h2><div><label className="block text-sm font-medium text-gray-700 mb-1.5">SEO title</label><input {...register('seo_title')} className={inputClass} placeholder={title || 'Project title for search engines'} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1.5">SEO description</label><textarea {...register('seo_description')} rows={5} className={`${inputClass} resize-none`} placeholder="A concise description for search results" /></div></section>}

      <div className="flex flex-col-reverse sm:flex-row gap-3"><button disabled={loading} className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold active:scale-[0.98] transition-all disabled:opacity-60">{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}{loading ? 'Saving project...' : project ? 'Update Project' : 'Create Project'}</button><button type="button" onClick={() => router.push(path('/dashboard/portfolio'))} className="px-6 py-3 rounded-xl border border-gray-200 text-gray-600">Cancel</button></div>
      {showMediaPicker && <MediaPickerModal onSelect={url => { if (mediaTarget === 'thumbnail') setValue('thumbnail', url); else addUnique(url, setImages); setShowMediaPicker(false) }} onClose={() => setShowMediaPicker(false)} />}
    </form>
  )
}
