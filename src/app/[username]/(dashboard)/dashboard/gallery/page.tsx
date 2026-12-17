import { requireUser } from '@/lib/auth'
import Link from '@/components/shared/PortfolioLink'
import { Plus } from 'lucide-react'
import { getGalleryImages, getGalleryAlbums } from '@/lib/actions/index'
import GalleryAdmin from '@/components/dashboard/GalleryAdmin'
import RouteLoadingLink from '@/components/shared/RouteLoadingLink'

export const metadata = { title: 'Gallery - Admin' }

export default async function GalleryAdminPage({ searchParams }: { searchParams: Promise<{ page?: string; album?: string }> }) {
  const { user } = await requireUser()
  const params = await searchParams
  const page = Number(params.page) || 1
  const [{ data: images, count }, albums] = await Promise.all([
    getGalleryImages(user.id, { page, limit: 30 }),
    getGalleryAlbums(user.id),
  ])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Gallery</h1>
          <p className="text-gray-500 text-sm mt-1">{count} images · {albums.length} albums</p>
        </div>
        <RouteLoadingLink href="/dashboard/gallery/upload" ariaLabel="Upload gallery images" className="inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm shadow-md hover:shadow-lg active:scale-[0.98] transition-all">
          <Plus className="w-4 h-4" /> Upload Images
        </RouteLoadingLink>
      </div>
      <GalleryAdmin images={images} albums={albums} total={count} page={page} />
    </div>
  )
}
