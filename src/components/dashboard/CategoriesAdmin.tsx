'use client'

import { useState } from 'react'
import { Plus, Edit, Trash2, Save, X, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { slugify } from '@/lib/utils'
import type { Category } from '@/types'

const TYPE_LABELS: Record<string, string> = {
  project: 'Portfolio', service: 'Services', gallery: 'Gallery', activity: 'Activities', blog: 'Blog'
}

interface CategoriesAdminProps { categories: Category[] }

export default function CategoriesAdmin({ categories: initialCategories }: CategoriesAdminProps) {
  const [categories, setCategories] = useState(initialCategories)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [form, setForm] = useState({ name: '', slug: '', type: 'project', color: '#2563eb', icon: 'tag' })
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const supabase = createClient()

  const groupedByType = Object.keys(TYPE_LABELS).reduce((acc: Record<string, Category[]>, type) => {
    acc[type] = categories.filter(c => c.type === type)
    return acc
  }, {})

  async function handleAdd() {
    if (!form.name) { toast.error('Name required'); return }
    setSaving(true)
    try {
      const { data, error } = await supabase.from('categories').insert({ ...form, slug: form.slug || slugify(form.name) }).select().single()
      if (error) throw error
      setCategories([...categories, data])
      setForm({ name: '', slug: '', type: 'project', color: '#2563eb', icon: 'tag' })
      setShowAddForm(false)
      toast.success('Category added')
    } catch (e: any) { toast.error(e.message || 'Failed to add') }
    finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this category?')) return
    setDeleting(id)
    const { error } = await supabase.from('categories').delete().eq('id', id)
    if (error) { setDeleting(null); toast.error('Failed to delete'); return }
    setCategories(categories.filter(c => c.id !== id))
    setDeleting(null)
    toast.success('Category deleted')
  }

  async function handleUpdate(category: Category) {
    setSaving(true)
    const { error } = await supabase.from('categories').update({ name: category.name, color: category.color, icon: category.icon }).eq('id', category.id)
    if (error) { setSaving(false); toast.error('Failed to update'); return }
    setCategories(categories.map(c => c.id === category.id ? category : c))
    setEditingId(null)
    toast.success('Category updated')
    setSaving(false)
  }

  return (
    <div className="space-y-6">
      <button type="button" onClick={() => setShowAddForm(true)} className="inline-flex min-h-11 items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm shadow-md hover:shadow-lg active:scale-[0.98] transition-all">
        <Plus className="w-4 h-4" /> Add Category
      </button>

      {showAddForm && (
        <div className="bg-white rounded-2xl border border-blue-200 p-5 space-y-4">
          <h3 className="font-semibold text-gray-900">New Category</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Name</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value, slug: slugify(e.target.value) })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" placeholder="Category name" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300 bg-white">
                {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Color</label>
              <div className="flex gap-2">
                <input type="color" value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} className="h-10 w-12 rounded-lg border border-gray-200 cursor-pointer" />
                <input value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Icon (Lucide name)</label>
              <input value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" placeholder="e.g. globe, camera" />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={handleAdd} disabled={saving} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {saving ? 'Saving...' : 'Save'}
            </button>
            <button onClick={() => setShowAddForm(false)} className="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm hover:bg-gray-50 transition-colors">Cancel</button>
          </div>
        </div>
      )}

      {Object.entries(groupedByType).map(([type, cats]) => (
        cats.length > 0 && (
          <div key={type} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50">
              <h3 className="font-semibold text-gray-900 text-sm">{TYPE_LABELS[type]} Categories</h3>
            </div>
            <div className="divide-y divide-gray-50">
              {cats.map(cat => (
                <div key={cat.id} className="flex items-center gap-4 px-5 py-3 hover:bg-gray-50 transition-colors">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                  {editingId === cat.id ? (
                    <div className="flex flex-1 items-center gap-3">
                      <input defaultValue={cat.name} onChange={e => { cat.name = e.target.value }}
                        className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-300" />
                      <button type="button" onClick={() => handleUpdate(cat)} disabled={saving} className="min-h-9 min-w-9 p-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 disabled:opacity-60">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}</button>
                      <button type="button" onClick={() => setEditingId(null)} className="min-h-9 min-w-9 p-1.5 bg-gray-50 text-gray-500 rounded-lg hover:bg-gray-100"><X className="w-4 h-4" /></button>
                    </div>
                  ) : (
                    <>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 text-sm">{cat.name}</p>
                        <p className="text-xs text-gray-400">/{cat.slug}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setEditingId(cat.id)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => handleDelete(cat.id)} disabled={deleting === cat.id} className="min-h-9 min-w-9 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-60">
                          {deleting === cat.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )
      ))}
    </div>
  )
}
