'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Trash2, Star, FolderOpen, Check, Pencil, X, Save } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { deleteGalleryImage, updateGalleryImage } from '@/lib/actions/gallery'
import { toast } from 'sonner'
import type { GalleryImage, GalleryAlbum } from '@/types'

interface GalleryAdminProps { images: GalleryImage[]; albums: GalleryAlbum[]; total: number; page: number }

export default function GalleryAdmin({ images: initialImages, albums, total, page }: GalleryAdminProps) {
  const [images, setImages] = useState(initialImages)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [activeAlbum, setActiveAlbum] = useState<string>('all')
  const [editing, setEditing] = useState<GalleryImage | null>(null)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  const filtered = activeAlbum === 'all' ? images : images.filter(img => img.album_id === activeAlbum)

  const toggleSelect = (id: string) => {
    const next = new Set(selected)
    next.has(id) ? next.delete(id) : next.add(id)
    setSelected(next)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this image?')) return
    try {
      await deleteGalleryImage(id)
    } catch {
      toast.error('Failed to delete')
      return
    }
    setImages(imgs => imgs.filter(i => i.id !== id))
    toast.success('Image deleted')
  }

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selected.size} image(s)?`)) return
    const ids = Array.from(selected)
    const { error } = await supabase.from('gallery_images').delete().in('id', ids)
    if (error) { toast.error('Failed to delete'); return }
    setImages(imgs => imgs.filter(i => !selected.has(i.id)))
    setSelected(new Set())
    toast.success(`${ids.length} image(s) deleted`)
  }

  const handleToggleFeatured = async (img: GalleryImage) => {
    const { error } = await supabase.from('gallery_images').update({ is_featured: !img.is_featured }).eq('id', img.id)
    if (error) { toast.error('Failed'); return }
    setImages(imgs => imgs.map(i => i.id === img.id ? { ...i, is_featured: !i.is_featured } : i))
  }

  return (
    <div className="space-y-5">
      {/* Album tabs */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setActiveAlbum('all')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeAlbum === 'all' ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}>
          All ({total})
        </button>
        {albums.map(album => (
          <button key={album.id} onClick={() => setActiveAlbum(album.id)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeAlbum === album.id ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}>
            {album.name}
          </button>
        ))}
      </div>

      {/* Bulk actions */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-2xl px-4 py-3">
          <span className="text-sm font-medium text-blue-700">{selected.size} selected</span>
          <button onClick={handleBulkDelete} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 text-white text-sm rounded-xl hover:bg-red-600 transition-colors">
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
          <button onClick={() => setSelected(new Set())} className="text-sm text-gray-500 hover:text-gray-700 ml-auto">Clear selection</button>
        </div>
      )}

      {/* Image grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400 bg-white rounded-2xl border border-gray-100">
          <p className="text-5xl mb-4">🖼️</p>
          <p className="font-medium">No images yet</p>
          <Link href="/dashboard/gallery/upload" className="text-blue-600 text-sm hover:underline">Upload your first image</Link>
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
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={e => { e.stopPropagation(); handleToggleFeatured(img) }}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${img.is_featured ? 'bg-yellow-400 text-yellow-900' : 'bg-white/80 text-gray-600 hover:bg-yellow-400 hover:text-yellow-900'}`}>
                  <Star className="w-3.5 h-3.5" />
                </button>
                <button onClick={e => { e.stopPropagation(); setEditing(img) }}
                  className="w-7 h-7 rounded-full bg-white/80 text-gray-600 flex items-center justify-center hover:bg-blue-500 hover:text-white transition-colors">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={e => { e.stopPropagation(); handleDelete(img.id) }}
                  className="w-7 h-7 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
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
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <form className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6 space-y-4" onClick={event => event.stopPropagation()} onSubmit={async event => {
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
            <div className="flex items-center justify-between"><h2 className="font-semibold text-gray-900">Edit image</h2><button type="button" onClick={() => setEditing(null)} className="p-1 rounded-lg hover:bg-gray-100"><X className="w-4 h-4" /></button></div>
            <img src={editing.image_url} alt={editing.title || ''} className="w-full h-44 object-cover rounded-xl bg-gray-100" />
            <div><label className="block text-xs text-gray-500 mb-1">Title</label><input name="title" defaultValue={editing.title || ''} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm" /></div>
            <div><label className="block text-xs text-gray-500 mb-1">Description</label><textarea name="description" defaultValue={editing.description || ''} rows={3} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm resize-none" /></div>
            <div><label className="block text-xs text-gray-500 mb-1">Album</label><select name="album_id" defaultValue={editing.album_id || ''} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white"><option value="">No album</option>{albums.map(album => <option key={album.id} value={album.id}>{album.name}</option>)}</select></div>
            <label className="flex items-center gap-2 text-sm text-gray-700"><input name="is_featured" type="checkbox" defaultChecked={editing.is_featured} className="w-4 h-4 rounded text-blue-600" /> Featured image</label>
            <div className="flex gap-3"><button disabled={saving} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold disabled:opacity-60"><Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save changes'}</button><button type="button" onClick={() => setEditing(null)} className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm">Cancel</button></div>
          </form>
        </div>
      )}

      {/* Pagination */}
      {Math.ceil(total / 30) > 1 && (
        <div className="flex justify-center gap-3">
          {page > 1 && <Link href={`?page=${page - 1}`} className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 transition-colors">Previous</Link>}
          <span className="px-4 py-2 text-sm text-gray-500">Page {page} of {Math.ceil(total / 30)}</span>
          {page * 30 < total && <Link href={`?page=${page + 1}`} className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 transition-colors">Next</Link>}
        </div>
      )}
    </div>
  )
}
