'use client'

import ContentManager, { type ContentField } from '@/components/dashboard/ContentManager'

const FIELDS: ContentField[] = [
  { name: 'value', label: 'Number, e.g. 50+', required: true },
  { name: 'label', label: 'Label, e.g. Projects done', required: true },
  { name: 'sort_order', label: 'Order (lowest first)', type: 'number' },
  { name: 'is_active', label: 'Show on portfolio', type: 'checkbox' },
]

export default function Page() {
  return <ContentManager table="statistics" title="Statistics" description="The numbers on your Home and About pages." itemName="statistic" fields={FIELDS} titleField="value" subtitleField="label" />
}
