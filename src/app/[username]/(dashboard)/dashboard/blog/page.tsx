import { requireUser } from '@/lib/auth'
import Link from '@/components/shared/PortfolioLink'
import { Plus } from 'lucide-react'
import { getBlogPosts } from '@/lib/actions/index'
import BlogAdmin from '@/components/dashboard/BlogAdmin'
import RouteLoadingLink from '@/components/shared/RouteLoadingLink'

export const metadata = { title: 'Blog - Admin' }

export default async function BlogAdminPage({ searchParams }: { searchParams: Promise<{ page?: string; status?: string }> }) {
  const { user } = await requireUser()
  const params = await searchParams
  const page = Number(params.page) || 1
  const { data: posts, count } = await getBlogPosts(user.id, { page, limit: 12 })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Blog</h1>
          <p className="text-gray-500 text-sm mt-1">{count} posts total</p>
        </div>
        <RouteLoadingLink href="/dashboard/blog/new" ariaLabel="Create a new blog post" className="inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm shadow-md hover:shadow-lg active:scale-[0.98] transition-all">
          <Plus className="w-4 h-4" /> New Post
        </RouteLoadingLink>
      </div>
      <BlogAdmin posts={posts} total={count} page={page} />
    </div>
  )
}
