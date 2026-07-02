import BlogEditor from '@/components/dashboard/BlogEditor'
import { getBlogPostBySlug, getCategories } from '@/lib/actions/index'

export const metadata = { title: 'New Blog Post - Admin' }

export default async function NewBlogPage() {
  const categories = await getCategories('blog')
  // Map to blog categories
  const { data: blogCategories } = await import('@/lib/supabase/server').then(async m => {
    const supabase = await m.createClient()
    return supabase.from('blog_categories').select('*').eq('is_active', true).order('sort_order')
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">New Blog Post</h1>
        <p className="text-gray-500 text-sm mt-1">Write and publish a new article.</p>
      </div>
      <BlogEditor categories={blogCategories ?? []} />
    </div>
  )
}
