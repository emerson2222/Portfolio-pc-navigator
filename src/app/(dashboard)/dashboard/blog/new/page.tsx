import { getBlogCategories } from '@/lib/actions/index'
import BlogEditor from '@/components/dashboard/BlogEditor'

export const metadata = { title: 'New Blog Post - Admin' }

export default async function NewBlogPage() {
  const categories = await getBlogCategories()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">New Blog Post</h1>
        <p className="text-gray-500 text-sm mt-1">Write and publish a new article.</p>
      </div>
      <BlogEditor categories={categories} />
    </div>
  )
}
