'use client'

import { useState } from 'react'
import Link from '@/components/shared/PortfolioLink'
import Image from 'next/image'
import { motion } from 'framer-motion'
import Lightbox from 'yet-another-react-lightbox'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails'
import 'yet-another-react-lightbox/styles.css'
import 'yet-another-react-lightbox/plugins/thumbnails.css'
import { ZoomIn, ArrowLeft, ArrowRight } from 'lucide-react'
import type { GalleryImage, GalleryAlbum, Category } from '@/types'

interface GalleryContentProps {
  images: GalleryImage[]
  albums: GalleryAlbum[]
  categories: Category[]
  total: number
  page: number
  currentAlbum?: string
}

export default function GalleryContent({ images, albums, total, page, currentAlbum }: GalleryContentProps) {
  const [lightboxIndex, setLightboxIndex] = useState(-1)
  const totalPages = Math.ceil(total / 24)

  const slides = images.map(img => ({ src: img.image_url, alt: img.title || '' }))

  // Split images into 3 columns for masonry
  const cols: GalleryImage[][] = [[], [], []]
  images.forEach((img, i) => cols[i % 3].push(img))

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-2">Gallery</p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 mb-4">Photo Gallery</h1>
          <p className="text-gray-500">A visual collection of my work and projects</p>
        </div>

        {/* Album filters */}
        {albums.length > 0 && (
          <div className="flex flex-wrap gap-2 justify-center mb-10">
            <Link href="/gallery" className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${!currentAlbum ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}>
              All ({total})
            </Link>
            {albums.map(album => (
              <Link key={album.id} href={`/gallery?album=${album.slug}`}
                className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${currentAlbum === album.slug ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}>
                {album.name}
              </Link>
            ))}
          </div>
        )}

        {images.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-5xl mb-4">🖼️</p>
            <p>No images in this gallery yet.</p>
          </div>
        ) : (
          /* Masonry grid */
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {cols.map((col, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-4">
                {col.map((img, imgIdx) => {
                  const globalIdx = colIdx + imgIdx * 3
                  return (
                    <motion.div
                      key={img.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: globalIdx * 0.04 }}
                      className="group relative overflow-hidden rounded-2xl bg-gray-100 cursor-pointer"
                      onClick={() => setLightboxIndex(globalIdx)}
                    >
                      <Image
                        src={img.image_url}
                        alt={img.title || 'Gallery image'}
                        width={400}
                        height={img.height && img.width ? Math.round(400 * img.height / img.width) : 300}
                        className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      {/* Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute bottom-3 left-3 right-3">
                          {img.title && <p className="text-white text-sm font-medium truncate">{img.title}</p>}
                          {img.album?.name && <p className="text-white/70 text-xs">{img.album.name}</p>}
                        </div>
                        <div className="absolute top-3 right-3">
                          <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <ZoomIn className="w-4 h-4 text-white" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-12">
            {page > 1 && (
              <Link href={`/gallery?page=${page - 1}${currentAlbum ? `&album=${currentAlbum}` : ''}`}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium transition-colors">
                <ArrowLeft className="w-4 h-4" /> Previous
              </Link>
            )}
            <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
            {page < totalPages && (
              <Link href={`/gallery?page=${page + 1}${currentAlbum ? `&album=${currentAlbum}` : ''}`}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium transition-colors">
                Next <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        )}
      </div>

      <Lightbox
        open={lightboxIndex >= 0}
        close={() => setLightboxIndex(-1)}
        index={lightboxIndex}
        slides={slides}
        plugins={[Zoom, Thumbnails]}
      />
    </div>
  )
}
