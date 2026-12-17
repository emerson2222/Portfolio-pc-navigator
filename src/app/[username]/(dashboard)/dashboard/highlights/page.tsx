'use client'

import ContentManager, { type ContentField } from '@/components/dashboard/ContentManager'

const FIELDS: ContentField[] = [
  { name: 'title', label: 'Title', required: true },
  { name: 'icon', label: 'Icon', type: 'select', initial: 'star', options: [{ value: 'star', label: 'Star' }, { value: 'shield-check', label: 'Shield' }, { value: 'clock', label: 'Clock' }, { value: 'dollar-sign', label: 'Money' }, { value: 'headphones', label: 'Support' }] },
  { name: 'description', label: 'Description', type: 'textarea' },
  { name: 'icon_color', label: 'Icon colour', type: 'color', initial: '#2563eb' },
  { name: 'icon_bg', label: 'Icon background', type: 'color', initial: '#eff6ff' },
  { name: 'sort_order', label: 'Order (lowest first)', type: 'number' },
  { name: 'is_active', label: 'Show on portfolio', type: 'checkbox' },
]

export default function Page() {
  return <ContentManager table="value_propositions" title="Why Choose Me" description="The cards on your Home page." itemName="card" fields={FIELDS} titleField="title" subtitleField="description" />
}
