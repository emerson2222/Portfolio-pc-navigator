import { pageMetadata, requirePortfolio } from '@/lib/portfolio/server'
import Link from '@/components/shared/PortfolioLink'
import Image from 'next/image'
import { getBlogPosts } from '@/lib/actions/index'
import { formatDate } from '@/lib/utils'
import { Clock, ArrowRight } from 'lucide-react'

export function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  return pageMetadata(params, '/blog', { title: 'Blog', description: 'Tips, insights and updates on technology, web development and more.' })
}

export default async function BlogPage({ params, searchParams }: { params: Promise<{ username: string }>; searchParams: Promise<{ page?: string }> }) {
  const { id } = await requirePortfolio(params)
  const query = await searchParams
  const page = Number(query.page) || 1
  const { data: posts, count } = await getBlogPosts(id, { page })

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-2">Blog</p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 mb-4">Insights & Updates</h1>
          <p className="text-gray-500 max-w-xl mx-auto">Tips, tutorials and updates on technology, web development, and business.</p>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-5xl mb-4">✍️</p>
            <p>No blog posts yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post, i) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group block bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="relative h-48 bg-gray-100 overflow-hidden">
                  {post.cover_image ? (
                    <Image src={post.cover_image} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                      <span className="text-5xl">📝</span>
                    </div>
                  )}
                  {post.category && (
                    <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold text-white" style={{ backgroundColor: post.category.color }}>
                      {post.category.name}
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
                    <span>{post.published_at ? formatDate(post.published_at, 'MMM d, yyyy') : 'Draft'}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{post.reading_time} min read</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">{post.title}</h3>
                  {post.excerpt && <p className="text-sm text-gray-500 line-clamp-2 mb-4">{post.excerpt}</p>}
                  <span className="flex items-center gap-1.5 text-sm text-blue-600 font-medium group-hover:gap-2.5 transition-all">
                    Read More <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
