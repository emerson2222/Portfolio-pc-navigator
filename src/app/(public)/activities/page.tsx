import type { Metadata } from 'next'
import { getActivities, getCategories } from '@/lib/actions/index'
import ActivitiesContent from '@/components/public/ActivitiesContent'

export const metadata: Metadata = { title: 'Activities', description: 'See what I\'ve been up to — latest work, installations, and completed projects.' }

export default async function ActivitiesPage({ searchParams }: { searchParams: Promise<{ page?: string; category?: string }> }) {
  const params = await searchParams
  const page = Number(params.page) || 1
  const category = params.category

  const [{ data: activities, count }, categories] = await Promise.all([
    getActivities({ page, limit: 10, category }),
    getCategories('activity'),
  ])

  return <ActivitiesContent activities={activities} categories={categories} total={count} page={page} currentCategory={category} />
}
