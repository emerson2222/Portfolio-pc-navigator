'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Save, Globe, Palette, User, MessageSquare, BarChart2, Loader2 } from 'lucide-react'
import { updateSettings } from '@/lib/actions/settings'

interface SettingsContentProps { settings: Record<string, any> }

const TABS = [
  { id: 'general', label: 'General', icon: Globe },
  { id: 'hero', label: 'Hero', icon: User },
  { id: 'contact', label: 'Contact', icon: MessageSquare },
  { id: 'branding', label: 'Branding', icon: Palette },
  { id: 'analytics', label: 'Analytics', icon: BarChart2 },
]

export default function SettingsContent({ settings }: SettingsContentProps) {
  const [tab, setTab] = useState('general')
  const [saving, setSaving] = useState(false)

  const { register, handleSubmit } = useForm({ defaultValues: {
    site_name: settings.site_name || '',
    site_tagline: settings.site_tagline || '',
    site_description: settings.site_description || '',
    hero_greeting: settings.hero_greeting || '',
    hero_name: settings.hero_name || '',
    hero_title: settings.hero_title || '',
    hero_description: settings.hero_description || '',
    hero_cta_primary: settings.hero_cta_primary || '',
    hero_cta_secondary: settings.hero_cta_secondary || '',
    hero_image: settings.hero_image || '',
    contact_email: settings.contact_email || '',
    contact_phone: settings.contact_phone || '',
    contact_whatsapp: settings.contact_whatsapp || '',
    contact_address: settings.contact_address || '',
    contact_hours: settings.contact_hours || '',
    footer_about: settings.footer_about || '',
    copyright_text: settings.copyright_text || '',
    google_analytics_id: settings.google_analytics_id || '',
    facebook_pixel_id: settings.facebook_pixel_id || '',
    primary_color: settings.primary_color || '#2563eb',
    secondary_color: settings.secondary_color || '#7c3aed',
  }})

  const onSubmit = async (data: any) => {
    setSaving(true)
    try {
      // Convert to key-value pairs
      const updates: Record<string, any> = {}
      Object.entries(data).forEach(([k, v]) => { updates[k] = v })
      await updateSettings(updates)
      toast.success('Settings saved!')
    } catch {
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const Field = ({ label, name, type = 'text', hint, rows }: any) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      {hint && <p className="text-xs text-gray-400 mb-1.5">{hint}</p>}
      {rows ? (
        <textarea {...register(name)} rows={rows} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 resize-none" />
      ) : (
        <input type={type} {...register(name)} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300" />
      )}
    </div>
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 overflow-x-auto">
        {TABS.map(t => {
          const Icon = t.icon
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex min-h-11 items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                tab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          )
        })}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
        {tab === 'general' && (
          <>
            <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">General Settings</h3>
            <Field label="Site Name" name="site_name" />
            <Field label="Tagline" name="site_tagline" />
            <Field label="Site Description" name="site_description" rows={3} hint="Used for SEO and meta tags" />
            <Field label="Footer About Text" name="footer_about" rows={2} />
            <Field label="Copyright Text" name="copyright_text" />
          </>
        )}

        {tab === 'hero' && (
          <>
            <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Hero Section</h3>
            <Field label="Greeting Text" name="hero_greeting" hint='e.g. "Hello, I am"' />
            <Field label="Your Full Name" name="hero_name" />
            <Field label="Professional Title" name="hero_title" />
            <Field label="Bio / Description" name="hero_description" rows={3} />
            <Field label="Primary Button Text" name="hero_cta_primary" />
            <Field label="Secondary Button Text" name="hero_cta_secondary" />
            <Field label="Hero Photo URL" name="hero_image" hint="Upload via Media Library, then paste URL here" />
          </>
        )}

        {tab === 'contact' && (
          <>
            <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Contact Information</h3>
            <Field label="Email Address" name="contact_email" type="email" />
            <Field label="Phone Number" name="contact_phone" />
            <Field label="WhatsApp Number" name="contact_whatsapp" hint="Include country code, e.g. +250788000000" />
            <Field label="Physical Address" name="contact_address" />
            <Field label="Working Hours" name="contact_hours" hint='e.g. "Mon-Fri: 8AM-6PM"' />
          </>
        )}

        {tab === 'branding' && (
          <>
            <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Branding</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Primary Color</label>
                <div className="flex gap-2">
                  <input type="color" {...register('primary_color')} className="h-11 w-14 rounded-xl border border-gray-200 cursor-pointer" />
                  <input {...register('primary_color')} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Secondary Color</label>
                <div className="flex gap-2">
                  <input type="color" {...register('secondary_color')} className="h-11 w-14 rounded-xl border border-gray-200 cursor-pointer" />
                  <input {...register('secondary_color')} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" />
                </div>
              </div>
            </div>
          </>
        )}

        {tab === 'analytics' && (
          <>
            <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Analytics</h3>
            <Field label="Google Analytics ID" name="google_analytics_id" hint="e.g. G-XXXXXXXXXX" />
            <Field label="Facebook Pixel ID" name="facebook_pixel_id" />
          </>
        )}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-md hover:shadow-lg active:scale-[0.98] transition-all disabled:opacity-60"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {saving ? 'Saving settings...' : 'Save Settings'}
      </button>
    </form>
  )
}
