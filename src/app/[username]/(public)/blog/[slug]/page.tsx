import { pageMetadata, requirePortfolio } from '@/lib/portfolio/server'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from '@/components/shared/PortfolioLink'
import { getBlogPostBySlug, getBlogPosts } from '@/lib/actions/index'
import { formatDate } from '@/lib/utils'
import { safeHtml } from '@/lib/portfolio/html'
import { Clock, Calendar, ArrowLeft, Tag } from 'lucide-react'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ username: string; slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const { id } = await requirePortfolio(params)
  const post = await getBlogPostBySlug(id, slug)
  if (!post) return { title: 'Not Found' }
  return pageMetadata(params, `/blog/${slug}`, {
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt || undefined,
    image: post.cover_image || undefined,
  })
}

export default async function BlogPostPage({ params }: { params: Promise<{ username: string; slug: string }> }) {
  const { slug } = await params
  const { id } = await requirePortfolio(params)
  const post = await getBlogPostBySlug(id, slug)
  if (!post) notFound()

  const { data: related } = await getBlogPosts(id, { limit: 3 })
  const relatedPosts = related.filter(p => p.id !== post.id).slice(0, 3)

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
          <Link href="/blog" className="flex items-center gap-1.5 hover:text-blue-600 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Blog
          </Link>
          <span>/</span>
          {post.category && (
            <>
              <span className="text-blue-600">{post.category.name}</span>
              <span>/</span>
            </>
          )}
          <span className="text-gray-900 truncate max-w-[200px]">{post.title}</span>
        </div>

        {/* Header */}
        <header className="mb-10">
          {post.category && (
            <span className="inline-block px-3 py-1.5 rounded-full text-sm font-semibold text-white mb-4" style={{ backgroundColor: post.category.color }}>
              {post.category.name}
            </span>
          )}
          <h1 className="font-display text-3xl md:text-4xl font-bold text-gray-900 mb-5 leading-tight">{post.title}</h1>
          <div className="flex flex-wrap items-center gap-5 text-sm text-gray-500">
            {post.author && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                  {(post.author.full_name || 'A')[0]}
                </div>
                <span>{post.author.full_name || 'Admin'}</span>
              </div>
            )}
            {post.published_at && (
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {formatDate(post.published_at, 'MMMM d, yyyy')}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {post.reading_time} min read
            </span>
          </div>
        </header>

        {/* Cover image */}
        {post.cover_image && (
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-gray-100 mb-10">
            <Image src={post.cover_image} alt={post.title} fill className="object-cover" priority />
          </div>
        )}

        {/* Content */}
        <article className="prose prose-lg max-w-none prose-headings:font-display prose-headings:text-gray-900 prose-p:text-gray-600 prose-a:text-blue-600 prose-img:rounded-2xl mb-12">
          {post.excerpt && <p className="lead text-xl text-gray-500 font-medium border-l-4 border-blue-500 pl-5 mb-8 not-prose">{post.excerpt}</p>}
          {post.content ? (
            <div dangerouslySetInnerHTML={{ __html: safeHtml(post.content) }} />
          ) : (
            <p className="text-gray-400 italic">No content yet.</p>
          )}
        </article>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-6 border-t border-gray-100 mb-12">
            <Tag className="w-4 h-4 text-gray-400 mt-1" />
            {post.tags.map(tag => (
              <span key={tag.id} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-sm">#{tag.name}</span>
            ))}
          </div>
        )}

        {/* Related posts */}
        {relatedPosts.length > 0 && (
          <div className="border-t border-gray-100 pt-12">
            <h2 className="font-display text-2xl font-bold text-gray-900 mb-6">More Posts</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {relatedPosts.map(p => (
                <Link key={p.id} href={`/blog/${p.slug}`} className="group block bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all">
                  <div className="h-36 relative bg-gray-100 overflow-hidden">
                    {p.cover_image ? (
                      <Image src={p.cover_image} alt={p.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center text-3xl">📝</div>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-gray-400 mb-1.5 flex items-center gap-1"><Clock className="w-3 h-3" />{p.reading_time} min read</p>
                    <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 group-hover:text-blue-600 transition-colors">{p.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
