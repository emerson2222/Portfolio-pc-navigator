import type { Metadata } from 'next'
import { getServices } from '@/lib/actions/services'
import { getCategories } from '@/lib/actions/index'
import ServicesContent from '@/components/public/ServicesContent'

export const metadata: Metadata = {
  title: 'Services',
  description: 'Professional technology and creative services tailored to your needs.',
}

export default async function ServicesPage() {
  const [services, categories] = await Promise.all([
    getServices(),
    getCategories('service'),
  ])
  return <ServicesContent services={services} categories={categories} />
}
