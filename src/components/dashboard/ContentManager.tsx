'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Plus, Edit, Trash2, Save, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { usePortfolio } from '@/components/shared/PortfolioContext'
import { slugify } from '@/lib/utils'

export interface ContentField {
  name: string
  label: string
  type?: 'text' | 'textarea' | 'number' | 'color' | 'select' | 'checkbox'
  options?: { value: string; label: string }[]
  required?: boolean
  initial?: string | number | boolean
}

interface Props {
  table: 'skills' | 'statistics' | 'faqs' | 'value_propositions' | 'blog_categories'
  title: string
  description: string
  itemName: string
  fields: ContentField[]
  titleField: string
  subtitleField?: string
  /** field that a unique web address is generated from */
  slugFrom?: string
}

const INPUT = 'w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-blue-300'

export default function ContentManager({ table, title, description, itemName, fields, titleField, subtitleField, slugFrom }: Props) {
  const ownerId = usePortfolio().id
  const [rows, setRows] = useState<any[]>([])
  const [form, setForm] = useState<Record<string, any> | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const { data, error } = await createClient().from(table).select('*').eq('owner_id', ownerId).order('sort_order')
    if (error) toast.error('Failed to load')
    setRows(data ?? [])
    setLoading(false)
  }, [table, ownerId])

  useEffect(() => { load() }, [load])

  const blank = () => Object.fromEntries(
    fields.map(f => [f.name, f.initial ?? (f.type === 'checkbox' ? true : f.type === 'number' ? 0 : '')]),
  )

  const save = async (event: FormEvent) => {
    event.preventDefault()
    if (!form) return
    setBusy(true)
    const values: Record<string, any> = Object.fromEntries(
      fields.map(f => [f.name, f.type === 'number' ? Number(form[f.name]) || 0 : form[f.name]]),
    )
    if (slugFrom && !form.id) values.slug = slugify(String(values[slugFrom])) || `item-${Date.now()}`
    const supabase = createClient()
    const { error } = form.id
      ? await supabase.from(table).update(values).eq('id', form.id)
      : await supabase.from(table).insert(values)
    setBusy(false)
    if (error) { toast.error(error.code === '23505' ? 'That name already exists' : 'Failed to save'); return }
    toast.success('Saved')
    setForm(null)
    load()
  }

  const remove = async (id: string) => {
    if (!confirm(`Delete this ${itemName}?`)) return
    const { error } = await createClient().from(table).delete().eq('id', id)
    if (error) { toast.error('Failed to delete'); return }
    toast.success('Deleted')
    load()
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">{title}</h1>
          <p className="text-gray-500 text-sm mt-1">{description}</p>
        </div>
        <button type="button" onClick={() => setForm(blank())} className="inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm shadow-md hover:shadow-lg">
          <Plus className="w-4 h-4" /> Add {itemName}
        </button>
      </div>

      {form && (
        <form onSubmit={save} className="bg-white rounded-2xl border border-blue-200 p-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {fields.map(field => (
              <label key={field.name} className={field.type === 'textarea' ? 'block sm:col-span-2' : 'block'}>
                <span className="text-xs text-gray-500 mb-1 block">{field.label}</span>
                {field.type === 'textarea' ? (
                  <textarea rows={3} required={field.required} value={form[field.name] ?? ''} onChange={e => setForm({ ...form, [field.name]: e.target.value })} className={INPUT} />
                ) : field.type === 'select' ? (
                  <select value={form[field.name] ?? ''} onChange={e => setForm({ ...form, [field.name]: e.target.value })} className={INPUT}>
                    {field.options?.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                ) : field.type === 'checkbox' ? (
                  <input type="checkbox" checked={!!form[field.name]} onChange={e => setForm({ ...form, [field.name]: e.target.checked })} className="h-5 w-5" />
                ) : (
                  <input type={field.type ?? 'text'} required={field.required} min={field.type === 'number' ? 0 : undefined} value={form[field.name] ?? ''} onChange={e => setForm({ ...form, [field.name]: e.target.value })} className={field.type === 'color' ? 'h-10 w-16 rounded-lg border border-gray-200' : INPUT} />
                )}
              </label>
            ))}
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={busy} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-60">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
            </button>
            <button type="button" onClick={() => setForm(null)} className="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50">
        {loading ? (
          <p className="p-8 text-center text-sm text-gray-400">Loading...</p>
        ) : rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-400">Nothing here yet. This section stays empty on your portfolio until you add something.</p>
        ) : rows.map(row => (
          <div key={row.id} className="flex items-center gap-3 px-5 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-medium text-gray-900 text-sm truncate">{row[titleField]}{row.is_active === false && <span className="ml-2 text-xs text-gray-400">(hidden)</span>}</p>
              {subtitleField && <p className="text-xs text-gray-400 truncate">{row[subtitleField]}</p>}
            </div>
            <button type="button" aria-label={`Edit ${row[titleField]}`} onClick={() => setForm({ ...row })} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Edit className="w-4 h-4" /></button>
            <button type="button" aria-label={`Delete ${row[titleField]}`} onClick={() => remove(row.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  )
}
