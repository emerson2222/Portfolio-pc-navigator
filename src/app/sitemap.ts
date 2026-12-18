import { MetadataRoute } from 'next'
import { createPublicClient } from '@/lib/supabase/public'

export const revalidate = 3600

const SECTIONS = ['', '/about', '/services', '/portfolio', '/gallery', '/activities', '/blog', '/contact']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.pc-navigator.tech'
  const supabase = createPublicClient()

  const [portfolios, projects, services, posts] = await Promise.all([
    supabase.rpc('list_portfolios'),
    supabase.from('projects').select('slug, updated_at, owner_id').eq('status', 'published'),
    supabase.from('services').select('slug, updated_at, owner_id').eq('is_published', true),
    supabase.from('blog_posts').select('slug, updated_at, owner_id').eq('status', 'published'),
  ])

  const usernames = new Map<string, string>(
    ((portfolios.data ?? []) as { id: string; username: string }[]).map(p => [p.id, p.username]),
  )

  const pages: MetadataRoute.Sitemap = [...usernames.values()].flatMap(username =>
    SECTIONS.map(section => ({ url: `${baseUrl}/${username}${section}`, changeFrequency: 'weekly' as const, priority: section ? 0.7 : 1 })),
  )

  const details = ([['portfolio', projects.data], ['services', services.data], ['blog', posts.data]] as const).flatMap(
    ([section, rows]) => (rows ?? []).filter(row => usernames.has(row.owner_id)).map(row => ({
      url: `${baseUrl}/${usernames.get(row.owner_id)}/${section}/${row.slug}`,
      lastModified: row.updated_at ? new Date(row.updated_at) : undefined,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  )

  return [{ url: baseUrl, changeFrequency: 'daily' as const, priority: 1 }, ...pages, ...details]
}
