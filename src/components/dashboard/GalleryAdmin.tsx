'use client'

import { useState } from 'react'
import RouteLoadingLink from '@/components/shared/RouteLoadingLink'
import Image from 'next/image'
import { Trash2, Star, FolderOpen, Check, Pencil, X, Save, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { deleteGalleryImage, updateGalleryImage } from '@/lib/actions/gallery'
import { toast } from 'sonner'
import { useScrollLock } from '@/hooks/useScrollLock'
import type { GalleryImage, GalleryAlbum } from '@/types'

interface GalleryAdminProps { images: GalleryImage[]; albums: GalleryAlbum[]; total: number; page: number }

export default function GalleryAdmin({ images: initialImages, albums, total, page }: GalleryAdminProps) {
  const [images, setImages] = useState(initialImages)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [activeAlbum, setActiveAlbum] = useState<string>('all')
  const [editing, setEditing] = useState<GalleryImage | null>(null)
  useScrollLock(editing !== null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [bulkDeleting, setBulkDeleting] = useState(false)
  const [toggling, setToggling] = useState<string | null>(null)
  const supabase = createClient()

  const filtered = activeAlbum === 'all' ? images : images.filter(img => img.album_id === activeAlbum)

  const toggleSelect = (id: string) => {
    const next = new Set(selected)
    next.has(id) ? next.delete(id) : next.add(id)
    setSelected(next)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this image?')) return
    setDeleting(id)
    try {
      await deleteGalleryImage(id)
    } catch {
      toast.error('Failed to delete')
      setDeleting(null)
      return
    }
    setDeleting(null)
    setImages(imgs => imgs.filter(i => i.id !== id))
    toast.success('Image deleted')
  }

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selected.size} image(s)?`)) return
    const ids = Array.from(selected)
    setBulkDeleting(true)
    const { error } = await supabase.from('gallery_images').delete().in('id', ids)
    if (error) { setBulkDeleting(false); toast.error('Failed to delete'); return }
    setBulkDeleting(false)
    setImages(imgs => imgs.filter(i => !selected.has(i.id)))
    setSelected(new Set())
    toast.success(`${ids.length} image(s) deleted`)
  }

  const handleToggleFeatured = async (img: GalleryImage) => {
    setToggling(img.id)
    const { error } = await supabase.from('gallery_images').update({ is_featured: !img.is_featured }).eq('id', img.id)
    setToggling(null)
    if (error) { toast.error('Failed'); return }
    setImages(imgs => imgs.map(i => i.id === img.id ? { ...i, is_featured: !i.is_featured } : i))
    toast.success(img.is_featured ? 'Removed from featured' : 'Marked as featured')
  }

  return (
    <div className="space-y-5">
      {/* Album tabs */}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setActiveAlbum('all')} aria-pressed={activeAlbum === 'all'} className={`min-h-11 px-4 py-2 rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${activeAlbum === 'all' ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}>
          All ({total})
        </button>
        {albums.map(album => (
          <button type="button" key={album.id} onClick={() => setActiveAlbum(album.id)} aria-pressed={activeAlbum === album.id} className={`min-h-11 px-4 py-2 rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${activeAlbum === album.id ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}>
            {album.name}
          </button>
        ))}
      </div>

      {/* Bulk actions */}
      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-3 bg-blue-50 border border-blue-200 rounded-2xl px-4 py-3">
          <span className="text-sm font-medium text-blue-700">{selected.size} selected</span>
          <button type="button" onClick={handleBulkDelete} disabled={bulkDeleting} className="flex min-h-9 items-center gap-1.5 px-3 py-1.5 bg-red-500 text-white text-sm rounded-xl hover:bg-red-600 transition-colors disabled:opacity-60">
            {bulkDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />} {bulkDeleting ? 'Deleting...' : 'Delete'}
          </button>
          <button onClick={() => setSelected(new Set())} className="text-sm text-gray-500 hover:text-gray-700 ml-auto">Clear selection</button>
        </div>
      )}

      {/* Image grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400 bg-white rounded-2xl border border-gray-100">
          <p className="text-5xl mb-4">🖼️</p>
          <p className="font-medium">No images yet</p>
          <RouteLoadingLink href="/dashboard/gallery/upload" ariaLabel="Upload your first gallery image" className="text-blue-600 text-sm hover:underline">Upload your first image</RouteLoadingLink>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {filtered.map(img => (
            <div key={img.id} className="group relative aspect-square rounded-xl overflow-hidden bg-gray-100 border-2 transition-all cursor-pointer"
              style={{ borderColor: selected.has(img.id) ? '#2563eb' : 'transparent' }}
              onClick={() => toggleSelect(img.id)}>
              <Image src={img.image_url} alt={img.title || ''} fill className="object-cover" />

              {/* Selection indicator */}
              <div className={`absolute top-2 left-2 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center transition-all ${selected.has(img.id) ? 'bg-blue-600' : 'bg-white/60'}`}>
                {selected.has(img.id) && <Check className="w-3 h-3 text-white" />}
              </div>

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />

              {/* Actions */}
              <div className="absolute top-2 right-2 flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                <button type="button" onClick={e => { e.stopPropagation(); handleToggleFeatured(img) }} disabled={toggling === img.id} aria-label={img.is_featured ? 'Remove featured status' : 'Mark as featured'}
                  className={`min-h-9 min-w-9 rounded-full flex items-center justify-center transition-colors disabled:opacity-60 ${img.is_featured ? 'bg-yellow-400 text-yellow-900' : 'bg-white/80 text-gray-600 hover:bg-yellow-400 hover:text-yellow-900'}`}>
                  {toggling === img.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Star className="w-3.5 h-3.5" />}
                </button>
                <button type="button" onClick={e => { e.stopPropagation(); setEditing(img) }} aria-label={`Edit ${img.title || 'gallery image'}`}
                  className="min-h-9 min-w-9 rounded-full bg-white/80 text-gray-600 flex items-center justify-center hover:bg-blue-500 hover:text-white transition-colors">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={e => { e.stopPropagation(); handleDelete(img.id) }} disabled={deleting === img.id} aria-label={`Delete ${img.title || 'gallery image'}`}
                  className="min-h-9 min-w-9 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors disabled:opacity-60">
                  {deleting === img.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Title */}
              {img.title && (
                <div className="absolute bottom-0 left-0 right-0 px-2 py-1.5 bg-gradient-to-t from-black/60">
                  <p className="text-white text-xs truncate">{img.title}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4 overscroll-contain" role="dialog" aria-modal="true" onClick={() => setEditing(null)}>
          <form className="w-full max-w-lg max-h-[90dvh] overflow-y-auto overscroll-contain bg-white rounded-2xl shadow-2xl p-4 sm:p-6 space-y-4" onClick={event => event.stopPropagation()} onSubmit={async event => {
            event.preventDefault()
            setSaving(true)
            try {
              const form = new FormData(event.currentTarget)
              const result = await updateGalleryImage(editing.id, {
                title: String(form.get('title') || '') || null,
                description: String(form.get('description') || '') || null,
                album_id: String(form.get('album_id') || '') || null,
                is_featured: form.get('is_featured') === 'on',
              })
              setImages(current => current.map(image => image.id === editing.id ? { ...image, ...result.data } : image))
              setEditing(null)
              toast.success('Image updated')
            } catch { toast.error('Failed to update image') } finally { setSaving(false) }
          }}>
            <div className="flex items-center justify-between"><h2 className="font-semibold text-gray-900">Edit image</h2><button type="button" onClick={() => setEditing(null)} aria-label="Close image editor" className="min-h-9 min-w-9 rounded-lg p-1 hover:bg-gray-100"><X className="w-4 h-4" /></button></div>
            <img src={editing.image_url} alt={editing.title || ''} className="w-full h-44 object-cover rounded-xl bg-gray-100" />
            <div><label className="block text-xs text-gray-500 mb-1">Title</label><input name="title" defaultValue={editing.title || ''} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm" /></div>
            <div><label className="block text-xs text-gray-500 mb-1">Description</label><textarea name="description" defaultValue={editing.description || ''} rows={3} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm resize-none" /></div>
            <div><label className="block text-xs text-gray-500 mb-1">Album</label><select name="album_id" defaultValue={editing.album_id || ''} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white"><option value="">No album</option>{albums.map(album => <option key={album.id} value={album.id}>{album.name}</option>)}</select></div>
            <label className="flex items-center gap-2 text-sm text-gray-700"><input name="is_featured" type="checkbox" defaultChecked={editing.is_featured} className="w-4 h-4 rounded text-blue-600" /> Featured image</label>
            <div className="flex flex-col-reverse sm:flex-row gap-3"><button disabled={saving} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold disabled:opacity-60">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}{saving ? 'Saving...' : 'Save changes'}</button><button type="button" onClick={() => setEditing(null)} className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm">Cancel</button></div>
          </form>
        </div>
      )}

      {/* Pagination */}
      {Math.ceil(total / 30) > 1 && (
        <div className="flex justify-center gap-3">
          {page > 1 && <RouteLoadingLink href={`?page=${page - 1}`} ariaLabel="Go to previous gallery page" className="min-h-11 px-4 py-2 flex items-center border border-gray-200 rounded-xl text-sm hover:bg-gray-50 transition-colors">Previous</RouteLoadingLink>}
          <span className="px-4 py-2 text-sm text-gray-500">Page {page} of {Math.ceil(total / 30)}</span>
          {page * 30 < total && <RouteLoadingLink href={`?page=${page + 1}`} ariaLabel="Go to next gallery page" className="min-h-11 px-4 py-2 flex items-center border border-gray-200 rounded-xl text-sm hover:bg-gray-50 transition-colors">Next</RouteLoadingLink>}
        </div>
      )}
    </div>
  )
}
