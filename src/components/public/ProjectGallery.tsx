'use client'

import { useState } from 'react'
import Image from 'next/image'
import Lightbox from 'yet-another-react-lightbox'
import 'yet-another-react-lightbox/styles.css'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails'
import 'yet-another-react-lightbox/plugins/thumbnails.css'
import { Images, ZoomIn } from 'lucide-react'

interface ProjectGalleryProps {
  images: Array<{ id: string; image_url: string; caption?: string | null }>
  title: string
}

export default function ProjectGallery({ images, title }: ProjectGalleryProps) {
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const slides = images.map(image => ({ src: image.image_url, alt: image.caption || title }))
  const mainImage = images[0]
  const otherImages = images.slice(1, 5)
  const openAt = (imageIndex: number) => { setIndex(imageIndex); setOpen(true) }

  return (
    <>
      <section aria-label={`${title} image gallery`} className="rounded-2xl overflow-hidden bg-gray-100 border border-gray-100">
        {images.length === 1 ? (
          <button type="button" onClick={() => openAt(0)} aria-label={`Open ${title} image gallery`} className="group relative block w-full aspect-[4/3] sm:aspect-video overflow-hidden text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30">
            <Image src={mainImage.image_url} alt={title} fill priority className="object-cover transition-transform duration-500 group-hover:scale-105" />
            <span className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-xl bg-black/55 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm sm:inset-auto sm:right-3 sm:left-auto"><ZoomIn className="h-4 w-4" /> Tap to enlarge</span>
          </button>
        ) : (
          <div className="grid grid-cols-1 gap-2 p-2 sm:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
            <button type="button" onClick={() => openAt(0)} aria-label={`Open ${title} image gallery`} className="group relative block aspect-[4/3] overflow-hidden rounded-xl text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 sm:aspect-video">
              <Image src={mainImage.image_url} alt={title} fill priority className="object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-xl bg-black/55 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm sm:inset-auto sm:right-3 sm:left-3"><Images className="h-4 w-4" /> View gallery ({images.length})</span>
            </button>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
              {otherImages.map((image, imageIndex) => (
                <button type="button" key={image.id} onClick={() => openAt(imageIndex + 1)} aria-label={`Open ${image.caption || `${title} image ${imageIndex + 2}`}`} className="group relative block aspect-[4/3] overflow-hidden rounded-xl text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 sm:aspect-auto sm:min-h-0">
                  <Image src={image.image_url} alt={image.caption || ''} fill className="object-cover transition-transform duration-300 group-hover:scale-105" />
                  <span className="absolute inset-x-2 bottom-2 rounded-lg bg-black/55 px-2 py-1 text-center text-[11px] font-semibold text-white backdrop-blur-sm sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">{imageIndex === 3 && images.length > 5 ? `+${images.length - 5} more` : 'Open image'}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <Lightbox open={open} close={() => setOpen(false)} index={index} slides={slides} plugins={[Zoom, Thumbnails]} />
    </>
  )
}
