'use client'

import { usePortfolio } from '@/components/shared/PortfolioContext'

import { useState } from 'react'
import Link from '@/components/shared/PortfolioLink'
import Image from 'next/image'
import { Search, FolderOpen, Briefcase, Activity, BookOpen, Loader2 } from 'lucide-react'
import NextLink from 'next/link'
import { Users } from 'lucide-react'
import { globalSearch, searchPortfolios } from '@/lib/actions/index'
import { debounce } from '@/lib/utils'

const TYPE_CONFIG = {
  project: { label: 'Project', icon: FolderOpen, color: 'text-blue-600 bg-blue-50', href: (slug: string) => `/portfolio/${slug}` },
  service: { label: 'Service', icon: Briefcase, color: 'text-purple-600 bg-purple-50', href: (slug: string) => `/services/${slug}` },
  activity: { label: 'Activity', icon: Activity, color: 'text-green-600 bg-green-50', href: (id: string) => `/activities` },
  blog: { label: 'Blog', icon: BookOpen, color: 'text-amber-600 bg-amber-50', href: (slug: string) => `/blog/${slug}` },
}

export default function SearchPage() {
  const { id } = usePortfolio()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any>(null)
  const [people, setPeople] = useState<{ username: string; display_name: string; headline: string | null; image: string | null }[]>([])
  const [loading, setLoading] = useState(false)

  const allResults = results ? [
    ...results.projects.map((r: any) => ({ ...r, type: 'project' })),
    ...results.services.map((r: any) => ({ ...r, type: 'service' })),
    ...results.activities.map((r: any) => ({ ...r, type: 'activity' })),
    ...results.posts.map((r: any) => ({ ...r, type: 'blog' })),
  ] : []

  const search = debounce(async (q: string) => {
    if (!q.trim() || q.length < 2) { setResults(null); setPeople([]); return }
    setLoading(true)
    try {
      const [data, portfolios] = await Promise.all([globalSearch(id, q), searchPortfolios(q)])
      setResults(data)
      setPeople(portfolios)
    } finally {
      setLoading(false)
    }
  }, 400)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value)
    search(e.target.value)
  }

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl font-bold text-gray-900 mb-3">Search</h1>
          <p className="text-gray-500">Find portfolios, projects, services, activities and blog posts.</p>
        </div>

        {/* Search input */}
        <div className="relative mb-8">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          {loading && <Loader2 className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-500 animate-spin" />}
          <input
            type="search"
            value={query}
            onChange={handleChange}
            placeholder="Search for anything..."
            autoFocus
            className="w-full pl-14 pr-14 py-4 text-base border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 shadow-sm transition-all"
          />
        </div>

        {/* Results */}
        {!query && (
          <div className="text-center py-16 text-gray-400">
            <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>Start typing to search...</p>
          </div>
        )}

        {query && !loading && allResults.length === 0 && people.length === 0 && results && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-4">🔍</p>
            <p className="font-medium text-gray-600">No results for "{query}"</p>
            <p className="text-sm mt-1">Try different keywords</p>
          </div>
        )}

        {people.length > 0 && (
          <div className="space-y-3 mb-8">
            <p className="text-sm font-medium text-gray-500 flex items-center gap-2"><Users className="w-4 h-4" /> Portfolios</p>
            {people.map(person => (
              // plain link: this goes to another user's portfolio, so it must not get the current username added
              <NextLink key={person.username} href={`/${person.username}`} className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all group">
                {person.image ? (
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 shrink-0">
                    <Image src={person.image} alt="" width={48} height={48} className="object-cover w-full h-full" />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold shrink-0">{person.display_name.charAt(0).toUpperCase()}</div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">{person.display_name}</p>
                  <p className="text-sm text-gray-400 truncate">@{person.username}{person.headline ? ` · ${person.headline}` : ''}</p>
                </div>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full shrink-0 text-blue-600 bg-blue-50">Portfolio</span>
              </NextLink>
            ))}
          </div>
        )}

        {allResults.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm text-gray-500">{allResults.length} result{allResults.length !== 1 ? 's' : ''} for "{query}"</p>
            {allResults.map((result: any) => {
              const config = TYPE_CONFIG[result.type as keyof typeof TYPE_CONFIG]
              const Icon = config.icon
              const href = config.href(result.slug || result.id)
              return (
                <Link
                  key={`${result.type}-${result.id}`}
                  href={href}
                  className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all group"
                >
                  {(result.thumbnail || result.cover_image) ? (
                    <div className="w-14 h-12 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                      <Image src={result.thumbnail || result.cover_image} alt="" width={56} height={48} className="object-cover w-full h-full" />
                    </div>
                  ) : (
                    <div className={`w-14 h-12 rounded-xl flex items-center justify-center shrink-0 ${config.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">{result.title}</p>
                    <p className="text-sm text-gray-400 truncate">{result.short_description || result.excerpt || result.description}</p>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${config.color}`}>{config.label}</span>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
