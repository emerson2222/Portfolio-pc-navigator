import { pageMetadata, requirePortfolio } from '@/lib/portfolio/server'
import { Suspense } from 'react'
import HeroSection from '@/components/public/HeroSection'
import ServicesSection from '@/components/public/ServicesSection'
import PortfolioSection from '@/components/public/PortfolioSection'
import ActivitiesSection from '@/components/public/ActivitiesSection'
import WhyChooseMeSection from '@/components/public/WhyChooseMeSection'
import TestimonialsSection from '@/components/public/TestimonialsSection'
import ContactCTASection from '@/components/public/ContactCTASection'
import SectionSkeleton from '@/components/shared/SectionSkeleton'
import {
  getSettings, getStatistics, getSocialLinks
} from '@/lib/actions/settings'
import { getServices } from '@/lib/actions/services'
import { getFeaturedProjects } from '@/lib/actions/projects'
import {
  getRecentActivities, getTestimonials, getValuePropositions, getCategories
} from '@/lib/actions/index'

export function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  return pageMetadata(params)
}

export default async function HomePage({ params }: { params: Promise<{ username: string }> }) {
  const { id } = await requirePortfolio(params)
  const [settings, statistics, socialLinks, services, projects, activities, testimonials, valueProps, categories] = await Promise.all([
    getSettings(id),
    getStatistics(id),
    getSocialLinks(id),
    getServices(id, { featured: true, limit: 6 }),
    getFeaturedProjects(id, 5),
    getRecentActivities(id, 4),
    getTestimonials(id, true),
    getValuePropositions(id),
    getCategories(id, 'project'),
  ])

  return (
    <>
      <HeroSection settings={settings} statistics={statistics} socialLinks={socialLinks} />
      <Suspense fallback={<SectionSkeleton />}>
        <ServicesSection services={services} />
      </Suspense>
      <Suspense fallback={<SectionSkeleton />}>
        <PortfolioSection projects={projects} categories={categories} />
      </Suspense>
      <Suspense fallback={<SectionSkeleton />}>
        <ActivitiesSection activities={activities} valueProps={valueProps} />
      </Suspense>
      <Suspense fallback={<SectionSkeleton />}>
        <TestimonialsSection testimonials={testimonials} />
      </Suspense>
      <ContactCTASection settings={settings} />
    </>
  )
}
