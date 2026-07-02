import { Suspense } from 'react'
import type { Metadata } from 'next'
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

export const metadata: Metadata = {
  title: 'PC Navigator - Technology Solutions & Creative Services',
  description: 'Professional technology solutions for businesses and individuals.',
}

export const revalidate = 60

export default async function HomePage() {
  const [settings, statistics, socialLinks, services, projects, activities, testimonials, valueProps, categories] = await Promise.all([
    getSettings(),
    getStatistics(),
    getSocialLinks(),
    getServices({ featured: true, limit: 6 }),
    getFeaturedProjects(5),
    getRecentActivities(4),
    getTestimonials(true),
    getValuePropositions(),
    getCategories('project'),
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
