import { pageMetadata, requirePortfolio } from '@/lib/portfolio/server'
import { getActivities, getCategories } from '@/lib/actions/index'
import ActivitiesContent from '@/components/public/ActivitiesContent'

export function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  return pageMetadata(params, '/activities', { title: 'Activities', description: 'See what I\'ve been up to — latest work, installations, and completed projects.' })
}

export default async function ActivitiesPage({ params, searchParams }: { params: Promise<{ username: string }>; searchParams: Promise<{ page?: string; category?: string }> }) {
  const { id } = await requirePortfolio(params)
  const query = await searchParams
  const page = Number(query.page) || 1
  const category = query.category

  const [{ data: activities, count }, categories] = await Promise.all([
    getActivities(id, { page, limit: 10, category }),
    getCategories(id, 'activity'),
  ])

  return <ActivitiesContent activities={activities} categories={categories} total={count} page={page} currentCategory={category} />
}
