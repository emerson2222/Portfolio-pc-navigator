import AnalyticsContent from '@/components/dashboard/AnalyticsContent'
import { requireUser } from '@/lib/auth'

export const metadata = { title: 'Analytics - Admin' }

export default async function AnalyticsPage() {
  const { supabase, user } = await requireUser()

  const since = new Date()
  since.setDate(since.getDate() - 30)
  const [projectsRes, servicesRes, messagesRes, visitorsRes, activitiesRes, blogPostsRes] = await Promise.all([
    supabase.from('projects').select('id, view_count, created_at, status').eq('owner_id', user.id).order('created_at'),
    supabase.from('services').select('id, title, view_count, is_published').eq('owner_id', user.id),
    supabase.from('messages').select('id, status, created_at').eq('owner_id', user.id).order('created_at'),
    supabase.from('visitor_logs').select('id, country, device_type, page_path, created_at').eq('owner_id', user.id).gte('created_at', since.toISOString()).order('created_at', { ascending: true }).limit(5000),
    supabase.from('activities').select('id, view_count, created_at').eq('owner_id', user.id).order('created_at'),
    supabase.from('blog_posts').select('id, view_count, created_at').eq('owner_id', user.id).order('created_at'),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Performance overview and insights</p>
      </div>
      <AnalyticsContent
        projects={projectsRes.data ?? []}
        services={servicesRes.data ?? []}
        messages={messagesRes.data ?? []}
        visitors={visitorsRes.data ?? []}
        activities={activitiesRes.data ?? []}
        blogPosts={blogPostsRes.data ?? []}
      />
    </div>
  )
}
