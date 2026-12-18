import { cache } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createPublicClient } from '@/lib/supabase/public'
import { USERNAME_PATTERN } from './paths'

export const getPortfolio = cache(async (username: string) => {
  if (!USERNAME_PATTERN.test(username)) return null
  const { data, error } = await createPublicClient().rpc('get_portfolio', { u: username })
  if (error) throw error
  return (data?.[0] ?? null) as { id: string; username: string } | null
})

/** The approved portfolio for this address, or a 404. */
export async function requirePortfolio(params: Promise<{ username: string }>) {
  const { username } = await params
  const portfolio = await getPortfolio(username)
  if (!portfolio) notFound()
  return portfolio
}

export const getSiteProfile = cache(async (ownerId: string) => {
  const { data } = await createPublicClient().from('settings').select('key, value').eq('owner_id', ownerId)
    .in('key', ['site_name', 'site_tagline', 'site_description', 'hero_name', 'hero_title', 'hero_image'])
  const settings = Object.fromEntries((data ?? []).map(row => [row.key, row.value])) as Record<string, string>
  const siteName = settings.site_name || settings.hero_name || 'Portfolio'
  return {
    siteName,
    headline: settings.site_tagline || settings.hero_title || 'Portfolio',
    description: settings.site_description || `${settings.hero_name || siteName}: services, projects and recent work.`,
    image: settings.hero_image || undefined,
  }
})

/** Title, description, canonical address and social preview for one page of one portfolio. */
export async function pageMetadata(
  params: Promise<{ username: string }>,
  path = '',
  page: { title?: string; description?: string; image?: string } = {},
): Promise<Metadata> {
  const { username, id } = await requirePortfolio(params)
  const site = await getSiteProfile(id)
  const title = page.title ?? `${site.siteName} - ${site.headline}`
  const description = page.description ?? site.description
  const url = `/${username}${path}`
  const image = page.image ?? site.image ?? `/api/og?title=${encodeURIComponent(title)}&site=${encodeURIComponent(site.siteName)}`
  return {
    title: page.title ?? { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', title, description, url, siteName: site.siteName, images: [image] },
  }
}

/** Per-portfolio branding: accent colour and the owner's own Google Analytics id. */
export const getBranding = cache(async (ownerId: string) => {
  const { data } = await createPublicClient().from('settings').select('key, value').eq('owner_id', ownerId)
    .in('key', ['primary_color', 'google_analytics_id'])
  const settings = Object.fromEntries((data ?? []).map(row => [row.key, row.value])) as Record<string, string>
  return { accent: settings.primary_color || null, analyticsId: (settings.google_analytics_id || '').trim() || null }
})
