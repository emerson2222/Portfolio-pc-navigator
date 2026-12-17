'use client'

import ContentManager, { type ContentField } from '@/components/dashboard/ContentManager'

const FIELDS: ContentField[] = [
  { name: 'question', label: 'Question', required: true },
  { name: 'answer', label: 'Answer', type: 'textarea', required: true },
  { name: 'sort_order', label: 'Order (lowest first)', type: 'number' },
  { name: 'is_active', label: 'Show on portfolio', type: 'checkbox' },
]

export default function Page() {
  return <ContentManager table="faqs" title="FAQs" description="Questions shown on your Contact page." itemName="question" fields={FIELDS} titleField="question" subtitleField="answer" />
}
