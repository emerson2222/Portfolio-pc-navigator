import { getMediaFiles } from '@/lib/actions/media'
import MediaLibraryContent from '@/components/dashboard/MediaLibraryContent'

export const metadata = { title: 'Media Library - Admin' }

export default async function MediaPage({ searchParams }: { searchParams: { page?: string; type?: string; search?: string } }) {
  const page = Number(searchParams.page) || 1
  const { data: files, count } = await getMediaFiles({ page, type: searchParams.type, search: searchParams.search })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Media Library</h1>
        <p className="text-gray-500 text-sm mt-1">{count} files uploaded</p>
      </div>
      <MediaLibraryContent files={files} total={count} page={page} />
    </div>
  )
}
