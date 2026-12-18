'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Search, Loader2 } from 'lucide-react'
import { searchPortfolios } from '@/lib/actions/index'

export type PortfolioCard = { username: string; display_name: string; headline: string | null; image: string | null }

function Card({ person }: { person: PortfolioCard }) {
  return (
    <Link href={`/${person.username}`} className="flex min-w-0 items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-white rounded-2xl border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all group">
      {person.image ? (
        <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 shrink-0">
          <Image src={person.image} alt="" width={48} height={48} className="object-cover w-full h-full" />
        </div>
      ) : (
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold shrink-0">{person.display_name.charAt(0).toUpperCase()}</div>
      )}
      <div className="min-w-0">
        <p className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">{person.display_name}</p>
        <p className="text-sm text-gray-400 truncate">@{person.username}{person.headline ? ` · ${person.headline}` : ''}</p>
      </div>
    </Link>
  )
}

export default function PortfolioFinder({ initial }: { initial: PortfolioCard[] }) {
  const [query, setQuery] = useState('')
  const [found, setFound] = useState<PortfolioCard[] | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (query.trim().length < 2) { setFound(null); return }
    setLoading(true)
    let current = true
    const timer = setTimeout(async () => {
      try {
        const rows = await searchPortfolios(query)
        if (current) setFound(rows)
      } finally {
        if (current) setLoading(false)
      }
    }, 350)
    return () => { current = false; clearTimeout(timer) }
  }, [query])

  const list = found ?? initial
  return (
    <div>
      <div className="relative max-w-xl mx-auto mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        {loading && <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-500 animate-spin" />}
        <input
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Search a name or username..."
          aria-label="Search portfolios"
          className="w-full pl-12 pr-12 py-3.5 sm:py-4 text-base border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 shadow-sm"
        />
      </div>
      {list.length === 0 ? (
        <p className="text-center text-gray-400 py-8">{found ? `No portfolio found for "${query}".` : 'No portfolios yet.'}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {list.map(person => <Card key={person.username} person={person} />)}
        </div>
      )}
    </div>
  )
}
