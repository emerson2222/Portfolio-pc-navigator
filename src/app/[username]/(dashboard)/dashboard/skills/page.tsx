'use client'

import ContentManager, { type ContentField } from '@/components/dashboard/ContentManager'

const FIELDS: ContentField[] = [
  { name: 'name', label: 'Skill', required: true },
  { name: 'category', label: 'Group (skills with the same group appear together)', required: true, initial: 'Technical' },
  { name: 'proficiency', label: 'Level (0 to 100)', type: 'number', initial: 80 },
  { name: 'sort_order', label: 'Order (lowest first)', type: 'number' },
  { name: 'is_active', label: 'Show on portfolio', type: 'checkbox' },
]

export default function Page() {
  return <ContentManager table="skills" title="Skills" description="Shown on your About page." itemName="skill" fields={FIELDS} titleField="name" subtitleField="category" />
}
