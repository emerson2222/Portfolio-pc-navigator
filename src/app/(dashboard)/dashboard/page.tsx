import { getDashboardStats, getMessages } from '@/lib/actions/index'
import { getFeaturedProjects } from '@/lib/actions/projects'
import { getServices } from '@/lib/actions/services'
import DashboardContent from '@/components/dashboard/DashboardContent'

export const metadata = { title: 'Dashboard - PC Navigator Admin' }

export default async function DashboardPage() {
  const [stats, { data: messages }, projects, services] = await Promise.all([
    getDashboardStats(),
    getMessages({ limit: 5 }),
    getFeaturedProjects(5),
    getServices({ limit: 5 }),
  ])

  return <DashboardContent stats={stats} messages={messages} projects={projects} services={services} />
}
