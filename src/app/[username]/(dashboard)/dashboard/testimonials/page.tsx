'use client'

import { usePortfolio } from '@/components/shared/PortfolioContext'

import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, Star, Save, X, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { getInitials } from '@/lib/utils'
import type { Testimonial } from '@/types'

const EMPTY = { client_name: '', client_title: '', client_company: '', content: '', rating: 5, service_type: '', is_featured: true, is_published: true }

export default function TestimonialsAdminPage() {
  const ownerId = usePortfolio().id
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Testimonial | null>(null)
  const [form, setForm] = useState<any>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase.from('testimonials').select('*').eq('owner_id', ownerId).order('sort_order').then(({ data }) => {
      setTestimonials(data ?? [])
      setLoading(false)
    })
  }, [])

  const openAdd = () => { setForm(EMPTY); setEditing(null); setShowForm(true) }
  const openEdit = (t: Testimonial) => { setForm({ ...t }); setEditing(t); setShowForm(true) }

  const save = async () => {
    if (!form.client_name || !form.content) { toast.error('Name and content required'); return }
    setSaving(true)
    try {
      if (editing) {
        const { data, error } = await supabase.from('testimonials').update(form).eq('id', editing.id).select().single()
        if (error) throw error
        setTestimonials(t => t.map(x => x.id === editing.id ? data : x))
        toast.success('Testimonial updated')
      } else {
        const { data, error } = await supabase.from('testimonials').insert(form).select().single()
        if (error) throw error
        setTestimonials(t => [data, ...t])
        toast.success('Testimonial added')
      }
      setShowForm(false)
    } catch (e: any) { toast.error(e.message) }
    finally { setSaving(false) }
  }

  const del = async (id: string) => {
    if (!confirm('Delete this testimonial?')) return
    setDeleting(id)
    const { error } = await supabase.from('testimonials').delete().eq('id', id)
    setDeleting(null)
    if (error) { toast.error('Failed to delete'); return }
    setTestimonials(t => t.filter(x => x.id !== id))
    toast.success('Deleted')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Testimonials</h1>
          <p className="text-gray-500 text-sm mt-1">{testimonials.length} testimonials</p>
        </div>
        <button type="button" onClick={openAdd} className="inline-flex min-h-11 items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm shadow-md hover:shadow-lg active:scale-[0.98] transition-all">
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-blue-200 p-4 sm:p-6 space-y-4">
          <h3 className="font-semibold text-gray-900">{editing ? 'Edit' : 'New'} Testimonial</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[['client_name', 'Client Name *'], ['client_title', 'Title/Position'], ['client_company', 'Company'], ['service_type', 'Service Type']].map(([key, label]) => (
              <div key={key}>
                <label className="text-xs text-gray-500 mb-1 block">{label}</label>
                <input value={form[key] || ''} onChange={e => setForm({ ...form, [key]: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" />
              </div>
            ))}
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Testimonial Content *</label>
            <textarea value={form.content || ''} onChange={e => setForm({ ...form, content: e.target.value })} rows={4}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300 resize-none" />
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Rating</label>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(n => (
                  <button key={n} type="button" onClick={() => setForm({ ...form, rating: n })} aria-label={`${n} star${n === 1 ? '' : 's'}`} className="rounded p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                    <Star className={`w-5 h-5 transition-colors ${n <= (form.rating || 5) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} />
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_featured} onChange={e => setForm({ ...form, is_featured: e.target.checked })} className="w-4 h-4 rounded text-blue-600" />
              <span className="text-sm text-gray-700">Featured</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_published} onChange={e => setForm({ ...form, is_published: e.target.checked })} className="w-4 h-4 rounded text-blue-600" />
              <span className="text-sm text-gray-700">Published</span>
            </label>
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button type="button" onClick={save} disabled={saving} className="flex min-h-11 items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {saving ? 'Saving...' : 'Save'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="min-h-11 px-5 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm hover:bg-gray-50 transition-colors">Cancel</button>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-44 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : testimonials.length === 0 ? (
        <div className="text-center py-20 text-gray-400 bg-white rounded-2xl border border-gray-100">
          <p className="text-5xl mb-4">💬</p>
          <p className="font-medium">No testimonials yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testimonials.map(t => (
            <div key={t.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex gap-1">
                  {[1,2,3,4,5].map(n => <Star key={n} className={`w-4 h-4 ${n <= t.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} />)}
                </div>
                <div className="flex items-center gap-1.5">
                  {t.is_featured && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">Featured</span>}
                  {!t.is_published && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Draft</span>}
                  <button type="button" onClick={() => openEdit(t)} aria-label={`Edit testimonial from ${t.client_name}`} className="min-h-9 min-w-9 p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Edit className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => del(t.id)} disabled={deleting === t.id} aria-label={`Delete testimonial from ${t.client_name}`} className="min-h-9 min-w-9 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-60">{deleting === t.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}</button>
                </div>
              </div>
              <p className="text-gray-600 text-sm italic mb-4 line-clamp-3">"{t.content}"</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {getInitials(t.client_name)}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{t.client_name}</p>
                  <p className="text-gray-400 text-xs">{[t.client_title, t.client_company].filter(Boolean).join(' · ')}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
