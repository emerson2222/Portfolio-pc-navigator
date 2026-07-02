import type { Metadata } from 'next'
import { getGalleryImages, getGalleryAlbums, getCategories } from '@/lib/actions/index'
import GalleryContent from '@/components/public/GalleryContent'

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'Browse photos from my completed projects, installations and design work.',
}

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ album?: string; page?: string }> }) {
  const params = await searchParams
  const page = Number(params.page) || 1
  const album = params.album

  const [{ data: images, count }, albums, categories] = await Promise.all([
    getGalleryImages({ album, page, limit: 24 }),
    getGalleryAlbums(),
    getCategories('gallery'),
  ])

  return <GalleryContent images={images} albums={albums} categories={categories} total={count} page={page} currentAlbum={album} />
}
