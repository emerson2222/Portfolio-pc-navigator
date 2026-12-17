import { pageMetadata, requirePortfolio } from '@/lib/portfolio/server'
import { getGalleryImages, getGalleryAlbums, getCategories } from '@/lib/actions/index'
import GalleryContent from '@/components/public/GalleryContent'

export function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  return pageMetadata(params, '/gallery', {
  title: 'Gallery',
  description: 'Browse photos from my completed projects, installations and design work.',
})
}

export default async function GalleryPage({ params, searchParams }: { params: Promise<{ username: string }>; searchParams: Promise<{ album?: string; page?: string }> }) {
  const { id } = await requirePortfolio(params)
  const query = await searchParams
  const page = Number(query.page) || 1
  const album = query.album

  const [{ data: images, count }, albums, categories] = await Promise.all([
    getGalleryImages(id, { album, page, limit: 24 }),
    getGalleryAlbums(id),
    getCategories(id, 'gallery'),
  ])

  return <GalleryContent images={images} albums={albums} categories={categories} total={count} page={page} currentAlbum={album} />
}
