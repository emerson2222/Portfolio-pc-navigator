import { notFound } from 'next/navigation'
import { getBlogCategories, getBlogPostById } from '@/lib/actions/index'
import BlogEditor from '@/components/dashboard/BlogEditor'

export const metadata = { title: 'Edit Blog Post - Admin' }

export default async function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [post, categories] = await Promise.all([getBlogPostById(id), getBlogCategories()])

  if (!post) notFound()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Edit Blog Post</h1>
        <p className="text-gray-500 text-sm mt-1">Update the article, SEO fields, cover image, and publishing status.</p>
      </div>
      <BlogEditor post={post} categories={categories} />
    </div>
  )
}
