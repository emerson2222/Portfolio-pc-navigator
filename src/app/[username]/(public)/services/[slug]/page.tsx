import { pageMetadata, requirePortfolio } from '@/lib/portfolio/server'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from '@/components/shared/PortfolioLink'
import Image from 'next/image'
import { getServiceBySlug } from '@/lib/actions/services'
import { getServices } from '@/lib/actions/services'
import { CheckCircle2, ArrowLeft, ArrowRight, MessageCircle, Globe, PenTool, Smartphone, Camera, Monitor, Network, Star } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

const ICON_MAP: Record<string, any> = { globe: Globe, 'pen-tool': PenTool, smartphone: Smartphone, camera: Camera, monitor: Monitor, network: Network, star: Star }

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ username: string; slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const { id } = await requirePortfolio(params)
  const service = await getServiceBySlug(id, slug)
  if (!service) return { title: 'Not Found' }
  return pageMetadata(params, `/services/${slug}`, {
    title: service.seo_title || service.title,
    description: service.seo_description || service.short_description || undefined,
    image: service.cover_image || undefined,
  })
}

export default async function ServicePage({ params }: { params: Promise<{ username: string; slug: string }> }) {
  const { slug } = await params
  const { id } = await requirePortfolio(params)
  const [service, allServices] = await Promise.all([
    getServiceBySlug(id, slug),
    getServices(id, { featured: true, limit: 6 }),
  ])

  if (!service) notFound()

  const Icon = ICON_MAP[service.icon] || Star
  const relatedServices = allServices.filter(s => s.id !== service.id).slice(0, 3)

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
          <Link href="/services" className="flex items-center gap-1.5 hover:text-blue-600 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Services
          </Link>
          <span>/</span>
          <span className="text-gray-900">{service.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Hero card */}
            <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm">
              <div className="flex items-start gap-5 mb-6">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${service.icon_color}15` }}>
                  <Icon className="w-8 h-8" style={{ color: service.icon_color }} />
                </div>
                <div>
                  <h1 className="font-display text-3xl font-bold text-gray-900">{service.title}</h1>
                  {service.category && (
                    <span className="inline-block mt-1 px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">{service.category.name}</span>
                  )}
                </div>
              </div>

              {service.cover_image && (
                <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100 mb-6">
                  <Image src={service.cover_image} alt={service.title} fill className="object-cover" />
                </div>
              )}

              {service.description && (
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{service.description}</p>
              )}
            </div>

            {/* Features */}
            {service.features && service.features.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <h2 className="font-semibold text-gray-900 text-lg mb-5">What's Included</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {service.features.map(feature => (
                    <div key={feature.id} className="flex items-start gap-3 p-3 rounded-xl bg-green-50 border border-green-100">
                      <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700">{feature.feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Gallery */}
            {service.gallery && service.gallery.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <h2 className="font-semibold text-gray-900 text-lg mb-5">Examples</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {service.gallery.map(img => (
                    <div key={img.id} className="aspect-square rounded-xl overflow-hidden bg-gray-100">
                      <Image src={img.image_url} alt={img.caption || ''} width={200} height={200} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Pricing */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4">Service Details</h3>
              {service.price && (
                <div className="mb-4 p-4 bg-blue-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Starting from</p>
                  <p className="text-3xl font-bold text-blue-600">{formatCurrency(service.price, service.currency)}</p>
                </div>
              )}
              {service.duration && (
                <div className="flex justify-between text-sm py-3 border-b border-gray-100">
                  <span className="text-gray-500">Duration</span>
                  <span className="font-medium text-gray-900">{service.duration}</span>
                </div>
              )}
              <div className="mt-5 space-y-3">
                <Link href="/contact" className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold hover:shadow-lg transition-all hover:-translate-y-0.5">
                  Get a Quote →
                </Link>
                <Link href={`https://wa.me/?text=Hi, I'm interested in your ${encodeURIComponent(service.title)} service`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl border-2 border-gray-200 text-gray-700 font-medium hover:border-green-300 hover:text-green-600 transition-all">
                  <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
                </Link>
              </div>
            </div>

            {/* Other services */}
            {relatedServices.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">Other Services</h3>
                <div className="space-y-3">
                  {relatedServices.map(s => {
                    const RelIcon = ICON_MAP[s.icon] || Star
                    return (
                      <Link key={s.id} href={`/services/${s.slug}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${s.icon_color}15` }}>
                          <RelIcon className="w-4 h-4" style={{ color: s.icon_color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors truncate">{s.title}</p>
                          {s.price && <p className="text-xs text-gray-400">From ${s.price}</p>}
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors" />
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
