import type { Metadata } from 'next'
import { getProjects } from '@/lib/actions/projects'
import { getCategories } from '@/lib/actions/index'
import PortfolioContent from '@/components/public/PortfolioContent'

export const metadata: Metadata = {
  title: 'Portfolio',
  description: 'View my completed projects across web development, CCTV, networking, and design.',
}

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<{ category?: string; page?: string }> }) {
  const params = await searchParams
  const page = Number(params.page) || 1
  const category = params.category

  const [{ data: projects, count }, categories] = await Promise.all([
    getProjects({ status: 'published', category, page, limit: 12 }),
    getCategories('project'),
  ])

  return <PortfolioContent projects={projects} categories={categories} total={count} page={page} currentCategory={category} />
}
