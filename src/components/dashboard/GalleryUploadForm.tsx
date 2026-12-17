'use client'

import { usePortfolioPath } from '@/components/shared/PortfolioContext'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { ArrowLeft, ImagePlus, Save, Loader2 } from 'lucide-react'
import Link from '@/components/shared/PortfolioLink'
import { uploadFile } from '@/lib/actions/media'
import { createGalleryImage } from '@/lib/actions/gallery'
import type { GalleryAlbum } from '@/types'

interface GalleryUploadFormProps { albums: GalleryAlbum[] }
const inputClass = 'w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300'

export default function GalleryUploadForm({ albums }: GalleryUploadFormProps) {
  const router = useRouter()
  const path = usePortfolioPath()
  const [files, setFiles] = useState<File[]>([])
  const [imageUrl, setImageUrl] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [albumId, setAlbumId] = useState('')
  const [featured, setFeatured] = useState(false)
  const [saving, setSaving] = useState(false)

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!files.length && !imageUrl.trim()) {
      toast.error('Choose at least one file or paste an image URL')
      return
    }
    setSaving(true)
    try {
      let created = 0
      if (imageUrl.trim()) {
        await createGalleryImage({ image_url: imageUrl.trim(), title, description, album_id: albumId || null, is_featured: featured })
        created += 1
      }
      for (const file of files) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('folder', 'gallery')
        const uploaded = await uploadFile(formData)
        if (uploaded.url) {
          await createGalleryImage({ image_url: uploaded.url, title: title || file.name, description, album_id: albumId || null, is_featured: featured })
          created += 1
        }
      }
      toast.success(`${created} image${created === 1 ? '' : 's'} added to the gallery`)
      router.push(path('/dashboard/gallery'))
      router.refresh()
    } catch (error: any) {
      toast.error(error?.message || 'Could not upload gallery images')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-6">
      <section className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-6 space-y-5">
        <div className="flex items-center gap-3"><ImagePlus className="w-5 h-5 text-blue-600" /><h2 className="font-semibold text-gray-900">Add gallery images</h2></div>
        <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Choose files</label><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={event => setFiles(Array.from(event.target.files ?? []))} className={`${inputClass} file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-blue-700`} /><p className="text-xs text-gray-400 mt-1">You can select multiple images at once. Files are stored in the media library too.</p>{files.length > 0 && <p className="text-sm text-blue-600 mt-2">{files.length} file{files.length === 1 ? '' : 's'} selected</p>}</div>
        <div className="relative"><div className="absolute inset-x-0 top-1/2 border-t border-gray-100" /><span className="relative bg-white px-3 text-xs text-gray-400 left-1/2 -translate-x-1/2">or</span></div>
        <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Image URL</label><input value={imageUrl} onChange={event => setImageUrl(event.target.value)} className={inputClass} placeholder="https://..." /></div>
      </section>
            <section className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-6 space-y-5"><h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Image details</h2>
<div><label className="block text-sm font-medium text-gray-700 mb-1.5">Title</label><input value={title} onChange={event => setTitle(event.target.value)} className={inputClass} placeholder="Project installation" /></div><div><label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label><textarea value={description} onChange={event => setDescription(event.target.value)} rows={4} className={`${inputClass} resize-none`} placeholder="Describe the image..." /></div><div><label className="block text-sm font-medium text-gray-700 mb-1.5">Album</label><select value={albumId} onChange={event => setAlbumId(event.target.value)} className={`${inputClass} bg-white`}><option value="">No album</option>{albums.map(album => <option key={album.id} value={album.id}>{album.name}</option>)}</select></div><label className="flex items-center gap-3 text-sm text-gray-700"><input type="checkbox" checked={featured} onChange={event => setFeatured(event.target.checked)} className="w-4 h-4 rounded text-blue-600" /> Feature image in the public gallery</label></section>
      <div className="flex flex-col-reverse gap-3 sm:flex-row"><button disabled={saving} className="inline-flex min-h-11 items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold active:scale-[0.98] transition-all disabled:opacity-60">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}{saving ? 'Uploading images...' : 'Add to Gallery'}</button><Link href="/dashboard/gallery" className="inline-flex min-h-11 items-center justify-center gap-2 px-6 py-3 rounded-xl border border-gray-200 text-gray-600"><ArrowLeft className="w-4 h-4" />Cancel</Link></div>
    </form>
  )
}
