'use client'

import { usePortfolioPath } from '@/components/shared/PortfolioContext'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Plus, Save, Trash2, Upload, X, Loader2 } from 'lucide-react'
import { createService, updateService } from '@/lib/actions/services'
import { slugify } from '@/lib/utils'
import type { Category, Service } from '@/types'

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  slug: z.string().min(1, 'Slug is required'),
  short_description: z.string().optional(),
  description: z.string().optional(),
  category_id: z.string().optional(),
  price: z.string().optional(),
  currency: z.string(),
  duration: z.string().optional(),
  cover_image: z.string().optional(),
  icon: z.string(),
  icon_color: z.string(),
  is_featured: z.boolean(),
  is_published: z.boolean(),
})

type FormValues = z.infer<typeof schema>

interface ServiceFormProps {
  service?: Service
  categories: Category[]
}

const inputClass = 'w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300'

export default function ServiceForm({ service, categories }: ServiceFormProps) {
  const router = useRouter()
  const path = usePortfolioPath()
  const [loading, setLoading] = useState(false)
  const [features, setFeatures] = useState<string[]>(service?.features?.map(item => item.feature) ?? [])
  const [featureInput, setFeatureInput] = useState('')
  const [galleryUrls, setGalleryUrls] = useState<string[]>(service?.gallery?.map(item => item.image_url) ?? [])
  const [galleryInput, setGalleryInput] = useState('')

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: service?.title ?? '',
      slug: service?.slug ?? '',
      short_description: service?.short_description ?? '',
      description: service?.description ?? '',
      category_id: service?.category_id ?? '',
      price: service?.price?.toString() ?? '',
      currency: service?.currency ?? 'USD',
      duration: service?.duration ?? '',
      cover_image: service?.cover_image ?? '',
      icon: service?.icon ?? 'star',
      icon_color: service?.icon_color ?? '#2563eb',
      is_featured: service?.is_featured ?? false,
      is_published: service?.is_published ?? true,
    },
  })
  const coverImage = watch('cover_image')

  const addFeature = () => {
    const value = featureInput.trim()
    if (value && !features.includes(value)) setFeatures(current => [...current, value])
    setFeatureInput('')
  }

  const addGalleryImage = () => {
    const value = galleryInput.trim()
    if (value && !galleryUrls.includes(value)) setGalleryUrls(current => [...current, value])
    setGalleryInput('')
  }

  const onSubmit = async (values: FormValues) => {
    setLoading(true)
    try {
      const payload = {
        ...values,
        category_id: values.category_id || null,
        price: values.price ? Number(values.price) : null,
      }
      if (service) {
        await updateService(service.id, payload, features, galleryUrls)
        toast.success('Service updated')
      } else {
        await createService(payload, features, galleryUrls)
        toast.success('Service created')
      }
      router.push(path('/dashboard/services'))
      router.refresh()
    } catch (error: any) {
      toast.error(error?.message || 'Could not save service')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-5xl">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
            <h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Service details</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
              <input {...register('title')} onChange={event => { register('title').onChange(event); if (!service) setValue('slug', slugify(event.target.value)) }} className={inputClass} placeholder="Website development" />
              {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Slug *</label>
              <input {...register('slug')} className={`${inputClass} font-mono`} placeholder="website-development" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Short description</label>
              <input {...register('short_description')} className={inputClass} placeholder="A concise description for cards" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full description</label>
              <textarea {...register('description')} rows={7} className={`${inputClass} resize-none`} placeholder="Explain what this service includes and who it is for..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Features</label>
              <div className="flex gap-2">
                <input value={featureInput} onChange={event => setFeatureInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addFeature() } }} className={inputClass} placeholder="Add a service feature" />
                <button type="button" onClick={addFeature} aria-label="Add service feature" className="min-h-11 min-w-11 rounded-xl bg-blue-50 text-blue-600"><Plus className="w-4 h-4" /></button>
              </div>
              <div className="space-y-2 mt-3">
                {features.map((feature, index) => (
                  <div key={`${feature}-${index}`} className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2 text-sm text-gray-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    <span className="flex-1">{feature}</span>
                    <button type="button" onClick={() => setFeatures(current => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove ${feature}`} className="min-h-9 min-w-9 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="font-semibold text-gray-900">Service gallery</h2>
              <span className="text-xs text-gray-400">{galleryUrls.length} images</span>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input value={galleryInput} onChange={event => setGalleryInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addGalleryImage() } }} className={inputClass} placeholder="Paste an image URL" />
              <button type="button" onClick={addGalleryImage} aria-label="Add service gallery image" className="min-h-11 min-w-11 rounded-xl bg-blue-50 text-blue-600"><Plus className="w-4 h-4" /></button>
            </div>
            {galleryUrls.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {galleryUrls.map((url, index) => (
                  <div key={`${url}-${index}`} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 group">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setGalleryUrls(current => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove gallery image ${index + 1}`} className="absolute top-2 right-2 min-h-9 min-w-9 rounded-full bg-red-500 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"><X className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-gray-400 text-center py-8">Add example images so visitors can see this service.</p>}
          </section>
        </div>

        <div className="space-y-6">
          <section className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
            <h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Publish</h2>
            <label className="flex items-center gap-3 text-sm text-gray-700"><input type="checkbox" {...register('is_published')} className="w-4 h-4 rounded text-blue-600" /> Published on website</label>
            <label className="flex items-center gap-3 text-sm text-gray-700"><input type="checkbox" {...register('is_featured')} className="w-4 h-4 rounded text-blue-600" /> Featured service</label>
          </section>
          <section className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
            <h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Pricing and category</h2>
            <div><label className="block text-xs text-gray-500 mb-1">Category</label><select {...register('category_id')} className={`${inputClass} bg-white`}><option value="">No category</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><div><label className="block text-xs text-gray-500 mb-1">Price</label><input type="number" step="0.01" {...register('price')} className={inputClass} placeholder="0" /></div><div><label className="block text-xs text-gray-500 mb-1">Currency</label><select {...register('currency')} className={`${inputClass} bg-white`}><option>USD</option><option>RWF</option><option>EUR</option><option>GBP</option></select></div></div>
            <div><label className="block text-xs text-gray-500 mb-1">Duration</label><input {...register('duration')} className={inputClass} placeholder="2–4 weeks" /></div>
          </section>
          <section className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
            <h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Appearance</h2>
            <div><label className="block text-xs text-gray-500 mb-1">Icon name</label><input {...register('icon')} className={inputClass} placeholder="globe" /></div>
            <div><label className="block text-xs text-gray-500 mb-1">Icon color</label><input type="color" {...register('icon_color')} className="w-full h-10 rounded-xl border border-gray-200" /></div>
            <div><label className="block text-xs text-gray-500 mb-1">Cover image URL</label><input {...register('cover_image')} className={inputClass} placeholder="https://..." /></div>
            {coverImage ? <img src={coverImage} alt="Cover preview" className="w-full aspect-video object-cover rounded-xl" /> : <div className="border-2 border-dashed border-gray-200 rounded-xl py-8 text-center text-xs text-gray-400"><Upload className="w-5 h-5 mx-auto mb-2" />Paste a cover URL</div>}
          </section>
        </div>
      </div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row"><button disabled={loading} className="inline-flex min-h-11 items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold active:scale-[0.98] transition-all disabled:opacity-60">{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}{loading ? 'Saving service...' : service ? 'Update Service' : 'Create Service'}</button><button type="button" onClick={() => router.push(path('/dashboard/services'))} className="min-h-11 px-6 py-3 rounded-xl border border-gray-200 text-gray-600">Cancel</button></div>
    </form>
  )
}
