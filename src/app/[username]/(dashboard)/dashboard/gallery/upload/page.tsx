import { requireUser } from '@/lib/auth'
import { getGalleryAlbums } from '@/lib/actions/index'
import GalleryUploadForm from '@/components/dashboard/GalleryUploadForm'

export const metadata = { title: 'Upload Gallery Images - Admin' }

export default async function GalleryUploadPage() {
  const { user } = await requireUser()
  const albums = await getGalleryAlbums(user.id)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Upload Gallery Images</h1>
        <p className="text-gray-500 text-sm mt-1">Add one or many images, assign an album, and publish them to your gallery.</p>
      </div>
      <GalleryUploadForm albums={albums} />
    </div>
  )
}
