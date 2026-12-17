import { pageMetadata, requirePortfolio } from '@/lib/portfolio/server'
import { getServices } from '@/lib/actions/services'
import { getCategories } from '@/lib/actions/index'
import ServicesContent from '@/components/public/ServicesContent'

export function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  return pageMetadata(params, '/services', {
  title: 'Services',
  description: 'Professional technology and creative services tailored to your needs.',
})
}

export default async function ServicesPage({ params }: { params: Promise<{ username: string }> }) {
  const { id } = await requirePortfolio(params)
  const [services, categories] = await Promise.all([
    getServices(id),
    getCategories(id, 'service'),
  ])
  return <ServicesContent services={services} categories={categories} />
}
