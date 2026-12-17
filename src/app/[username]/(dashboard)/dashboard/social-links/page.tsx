'use client'

import { usePortfolio } from '@/components/shared/PortfolioContext'

import { useState, useEffect } from 'react'
import { Plus, Save, Trash2, GripVertical, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import type { SocialLink } from '@/types'

const PLATFORMS = ['Facebook', 'LinkedIn', 'Twitter', 'Instagram', 'WhatsApp', 'YouTube', 'TikTok', 'GitHub', 'Behance', 'Dribbble']

export default function SocialLinksPage() {
  const ownerId = usePortfolio().id
  const [links, setLinks] = useState<SocialLink[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase.from('social_links').select('*').eq('owner_id', ownerId).order('sort_order').then(({ data }) => {
      setLinks(data ?? [])
      setLoading(false)
    })
  }, [])

  const add = () => setLinks([...links, { id: 'new-' + Date.now(), platform: 'Facebook', url: '', icon: 'facebook', is_active: true, sort_order: links.length }])

  const update = (id: string, field: string, value: any) => setLinks(links.map(l => l.id === id ? { ...l, [field]: value } : l))

  const remove = async (id: string) => {
    if (id.startsWith('new-')) { setLinks(links.filter(l => l.id !== id)); return }
    setDeleting(id)
    const { error } = await supabase.from('social_links').delete().eq('id', id)
    setDeleting(null)
    if (error) { toast.error('Failed to remove'); return }
    setLinks(links.filter(l => l.id !== id))
    toast.success('Removed')
  }

  const save = async () => {
    setSaving(true)
    try {
      for (const link of links) {
        if (link.id.startsWith('new-')) {
          const { id, ...data } = link
          await supabase.from('social_links').insert(data)
        } else {
          await supabase.from('social_links').update({ platform: link.platform, url: link.url, is_active: link.is_active }).eq('id', link.id)
        }
      }
      const { data } = await supabase.from('social_links').select('*').eq('owner_id', ownerId).order('sort_order')
      setLinks(data ?? [])
      toast.success('Social links saved!')
    } catch { toast.error('Failed to save') }
    finally { setSaving(false) }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Social Links</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your social media profile links.</p>
        </div>
        <button type="button" onClick={add} className="inline-flex min-h-11 items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm shadow-md hover:shadow-lg active:scale-[0.98] transition-all">
          <Plus className="w-4 h-4" /> Add Link
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading...</div>
        ) : links.length === 0 ? (
          <div className="p-16 text-center text-gray-400">
            <p className="text-4xl mb-3">🔗</p>
            <p>No social links yet. Add one!</p>
          </div>
        ) : links.map(link => (
          <div key={link.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
            <GripVertical className="w-4 h-4 text-gray-300 shrink-0 cursor-grab" />
            <select value={link.platform} onChange={e => update(link.id, 'platform', e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300 bg-white sm:w-36 shrink-0">
              {PLATFORMS.map(p => <option key={p}>{p}</option>)}
            </select>
            <input value={link.url} onChange={e => update(link.id, 'url', e.target.value)} placeholder="https://..."
              className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" />
            <label className="flex items-center gap-1.5 cursor-pointer shrink-0">
              <input type="checkbox" checked={link.is_active} onChange={e => update(link.id, 'is_active', e.target.checked)} className="w-4 h-4 rounded text-blue-600" />
              <span className="text-xs text-gray-500">Active</span>
            </label>
            <button type="button" onClick={() => remove(link.id)} disabled={deleting === link.id} aria-label={`Remove ${link.platform} link`} className="min-h-10 min-w-10 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0 disabled:opacity-60">{deleting === link.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            </button>
          </div>
        ))}
      </div>

      <button type="button" onClick={save} disabled={saving} className="inline-flex min-h-11 items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-md hover:shadow-lg active:scale-[0.98] transition-all disabled:opacity-60">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {saving ? 'Saving links...' : 'Save All Links'}
      </button>
    </div>
  )
}
