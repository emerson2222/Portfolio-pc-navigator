'use client'

import { useState } from 'react'
import Link from '@/components/shared/PortfolioLink'
import Image from 'next/image'
import { Edit, Trash2, Eye, MoreVertical, Clock, Calendar, Loader2 } from 'lucide-react'
import { deleteBlogPost } from '@/lib/actions/index'
import RouteLoadingLink from '@/components/shared/RouteLoadingLink'
import { toast } from 'sonner'
import { formatDate, timeAgo } from '@/lib/utils'
import type { BlogPost } from '@/types'

const STATUS_COLORS: Record<string, string> = {
  published: 'bg-green-100 text-green-700',
  draft: 'bg-yellow-100 text-yellow-700',
  archived: 'bg-red-100 text-red-600',
}

interface BlogAdminProps { posts: BlogPost[]; total: number; page: number }

export default function BlogAdmin({ posts: initialPosts, total, page }: BlogAdminProps) {
  const [posts, setPosts] = useState(initialPosts)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  async function handleDelete(id: string) {
    if (!confirm('Delete this post?')) return
    setDeleting(id)
    try {
      await deleteBlogPost(id)
      setPosts(p => p.filter(x => x.id !== id))
      toast.success('Post deleted')
    } catch { toast.error('Failed to delete') }
    finally { setDeleting(null) }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {posts.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">✍️</p>
          <p className="font-medium">No posts yet</p>
          <RouteLoadingLink href="/dashboard/blog/new" ariaLabel="Write your first blog post" className="text-blue-600 text-sm hover:underline">Write your first post</RouteLoadingLink>
        </div>
      ) : (
        <div className="divide-y divide-gray-50">
          {posts.map(post => (
            <div key={post.id} className="flex flex-col gap-3 p-4 transition-colors hover:bg-gray-50 sm:flex-row sm:items-center sm:gap-4">
              {/* Thumbnail */}
              <div className="w-16 h-12 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                {post.cover_image ? (
                  <Image src={post.cover_image} alt={post.title} width={64} height={48} className="object-cover w-full h-full" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center text-xl">📝</div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm truncate">{post.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1">
                      {post.category && (
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: `${post.category.color}15`, color: post.category.color }}>
                          {post.category.name}
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="w-3 h-3" /> {post.reading_time} min
                      </span>
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Calendar className="w-3 h-3" />
                        {post.published_at ? formatDate(post.published_at, 'MMM d, yyyy') : 'Not published'}
                      </span>
                      <span className="text-xs text-gray-400">{post.view_count} views</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${STATUS_COLORS[post.status]}`}>
                      {post.status}
                    </span>
                    <div className="relative">
                      <button type="button" onClick={() => setOpenMenu(openMenu === post.id ? null : post.id)} aria-label={`Actions for ${post.title}`} aria-expanded={openMenu === post.id} className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {openMenu === post.id && (
                        <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-xl border border-gray-100 shadow-xl py-1 z-10">
                          {post.status === 'published' && (
                            <Link href={`/blog/${post.slug}`} target="_blank" className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                              <Eye className="w-4 h-4 text-gray-400" /> View
                            </Link>
                          )}
                          <RouteLoadingLink href={`/dashboard/blog/${post.id}/edit`} ariaLabel={`Edit ${post.title}`} className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                            <Edit className="w-4 h-4 text-gray-400" /> Edit
                          </RouteLoadingLink>
                          <div className="h-px bg-gray-100 my-1" />
                          <button type="button" onClick={() => handleDelete(post.id)} disabled={deleting === post.id} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-60">
                            {deleting === post.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} {deleting === post.id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {Math.ceil(total / 12) > 1 && (
        <div className="flex flex-col gap-3 px-5 py-4 border-t border-gray-100 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">
          <p>{total} posts</p>
          <div className="flex gap-2">
            {page > 1 && <RouteLoadingLink href={`?page=${page - 1}`} ariaLabel="Go to previous blog page" className="min-h-11 flex items-center px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Previous</RouteLoadingLink>}
            {page * 12 < total && <RouteLoadingLink href={`?page=${page + 1}`} ariaLabel="Go to next blog page" className="min-h-11 flex items-center px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Next</RouteLoadingLink>}
          </div>
        </div>
      )}
    </div>
  )
}
