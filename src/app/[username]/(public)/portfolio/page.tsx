import { pageMetadata, requirePortfolio } from '@/lib/portfolio/server'
import { getProjects } from '@/lib/actions/projects'
import { getCategories } from '@/lib/actions/index'
import PortfolioContent from '@/components/public/PortfolioContent'

export function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  return pageMetadata(params, '/portfolio', {
  title: 'Portfolio',
  description: 'View my completed projects across web development, CCTV, networking, and design.',
})
}

export default async function PortfolioPage({ params, searchParams }: { params: Promise<{ username: string }>; searchParams: Promise<{ category?: string; page?: string }> }) {
  const { id } = await requirePortfolio(params)
  const query = await searchParams
  const page = Number(query.page) || 1
  const category = query.category

  const [{ data: projects, count }, categories] = await Promise.all([
    getProjects(id, { status: 'published', category, page, limit: 12 }),
    getCategories(id, 'project'),
  ])

  return <PortfolioContent projects={projects} categories={categories} total={count} page={page} currentCategory={category} />
}
