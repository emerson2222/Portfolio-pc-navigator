import Link from '@/components/shared/PortfolioLink'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="text-center max-w-lg">
        <div className="text-9xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
          404
        </div>
        <h1 className="font-display text-3xl font-bold text-gray-900 mb-3">Page Not Found</h1>
        <p className="text-gray-500 mb-8">Oops! The page you're looking for doesn't exist or has been moved.</p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link href="/" className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold hover:shadow-lg transition-all">
            Go Home
          </Link>
          <Link href="/contact" className="px-6 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold hover:border-blue-300 transition-all">
            Contact Me
          </Link>
        </div>
      </div>
    </div>
  )
}
