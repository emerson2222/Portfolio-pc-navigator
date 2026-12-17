'use client'

import ContentManager, { type ContentField } from '@/components/dashboard/ContentManager'

const FIELDS: ContentField[] = [
  { name: 'name', label: 'Name', required: true },
  { name: 'color', label: 'Colour', type: 'color', initial: '#2563eb' },
  { name: 'sort_order', label: 'Order (lowest first)', type: 'number' },
  { name: 'is_active', label: 'Show on portfolio', type: 'checkbox' },
]

export default function Page() {
  return <ContentManager table="blog_categories" title="Blog Categories" description="Groups for your blog posts." itemName="category" fields={FIELDS} titleField="name" subtitleField="slug" slugFrom="name" />
}
