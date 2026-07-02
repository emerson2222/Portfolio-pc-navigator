'use client'

import { useState } from 'react'
import Image from 'next/image'
import Lightbox from 'yet-another-react-lightbox'
import 'yet-another-react-lightbox/styles.css'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails'
import 'yet-another-react-lightbox/plugins/thumbnails.css'
import { ZoomIn } from 'lucide-react'

interface ProjectGalleryProps {
  images: Array<{ id: string; image_url: string; caption?: string | null }>
  title: string
}

export default function ProjectGallery({ images, title }: ProjectGalleryProps) {
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)

  const slides = images.map(img => ({ src: img.image_url, alt: img.caption || title }))
  const mainImage = images[0]
  const otherImages = images.slice(1, 5)

  return (
    <>
      <div className="rounded-2xl overflow-hidden bg-gray-100">
        {images.length === 1 ? (
          <div className="relative aspect-video cursor-zoom-in" onClick={() => { setIndex(0); setOpen(true) }}>
            <Image src={mainImage.image_url} alt={title} fill className="object-cover" />
            <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center">
              <ZoomIn className="w-8 h-8 text-white opacity-0 hover:opacity-100 transition-opacity" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2 p-2">
            {/* Main large image */}
            <div
              className="col-span-3 relative aspect-video cursor-zoom-in rounded-xl overflow-hidden group"
              onClick={() => { setIndex(0); setOpen(true) }}
            >
              <Image src={mainImage.image_url} alt={title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>
            {/* Thumbnails */}
            <div className="col-span-1 flex flex-col gap-2">
              {otherImages.map((img, i) => (
                <div
                  key={img.id}
                  className="relative flex-1 cursor-pointer rounded-xl overflow-hidden group"
                  onClick={() => { setIndex(i + 1); setOpen(true) }}
                >
                  <Image src={img.image_url} alt={img.caption || ''} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                  {i === 3 && images.length > 5 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-lg">
                      +{images.length - 5}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <Lightbox
        open={open}
        close={() => setOpen(false)}
        index={index}
        slides={slides}
        plugins={[Zoom, Thumbnails]}
      />
    </>
  )
}
