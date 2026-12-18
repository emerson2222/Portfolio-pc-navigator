import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, LayoutDashboard, Palette, Search, ShieldCheck } from 'lucide-react'
import { createPublicClient } from '@/lib/supabase/public'
import { ROOT_USERNAME } from '@/lib/portfolio/paths'
import PortfolioFinder, { type PortfolioCard } from '@/components/landing/PortfolioFinder'

export const revalidate = 300

export const metadata: Metadata = {
  title: { absolute: 'PC Navigator: create your own professional portfolio' },
  description: 'Create a free professional portfolio with your own address, services, projects, blog and contact form. Browse portfolios from other people too.',
  alternates: { canonical: '/' },
}

const FEATURES = [
  { icon: Palette, title: 'Ready-made design', text: 'A fast, mobile-friendly portfolio with your services, projects, gallery and blog.' },
  { icon: LayoutDashboard, title: 'Your own dashboard', text: 'Edit everything yourself: content, skills, statistics, FAQs and messages.' },
  { icon: Search, title: 'Easy to find', text: 'Your own address such as /yourname, search-engine friendly and listed here.' },
  { icon: ShieldCheck, title: 'Approved accounts', text: 'Every new portfolio is reviewed before it goes public.' },
]

export default async function LandingPage() {
  let people: PortfolioCard[] = []
  try {
    const { data } = await createPublicClient().rpc('list_portfolio_cards', { lim: 24 })
    people = (data ?? []) as PortfolioCard[]
  } catch {}

  return (
    <div className="min-h-screen overflow-x-hidden bg-white">
      <header className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link href="/" className="flex min-w-0 shrink items-center gap-2 font-display font-bold text-gray-900" aria-label="PC Navigator home">
            <Image src="/brand/pc-navigator-mark.svg" alt="" width={32} height={32} priority />
            <span className="truncate max-[400px]:hidden">PC Navigator</span>
          </Link>
          <nav className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Link href="/auth/login" className="px-3 sm:px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">Sign in</Link>
            <Link href="/auth/signup" className="whitespace-nowrap px-3 sm:px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-lg transition-all">Create Portfolio</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="bg-gradient-to-br from-blue-50 via-white to-purple-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 md:py-24 text-center">
            <h1 className="font-display text-3xl min-[400px]:text-4xl md:text-6xl font-bold text-gray-900 leading-tight break-words">Your professional portfolio, ready in minutes</h1>
            <p className="mt-4 sm:mt-5 text-base sm:text-lg text-gray-500 max-w-2xl mx-auto">Show your services, projects and work on your own address, and let clients contact you directly.</p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center items-stretch">
              <Link href="/auth/signup" className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg hover:shadow-xl transition-all">
                Create Portfolio <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/auth/login" className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl font-semibold text-gray-700 border border-gray-200 bg-white hover:bg-gray-50">Sign in</Link>
            </div>
            <p className="mt-4 text-sm text-gray-400">Already have one? <Link href="/auth/login" className="text-blue-600 hover:underline">Sign in</Link> to manage it.</p>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-gray-100 p-5 sm:p-6">
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4"><Icon className="w-5 h-5" /></div>
                <h2 className="font-semibold text-gray-900 mb-1">{title}</h2>
                <p className="text-sm text-gray-500">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20" id="portfolios">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-gray-900 text-center mb-6 sm:mb-8">Browse portfolios</h2>
          <PortfolioFinder initial={people} />
        </section>
      </main>

      <footer className="border-t border-gray-100 px-4 py-8 text-center text-sm text-gray-400">
        <Link href={`/${ROOT_USERNAME}`} className="hover:text-blue-600">About PC Navigator</Link>
        <span className="mx-2">·</span>© {new Date().getFullYear()} PC Navigator
      </footer>
    </div>
  )
}
