'use client'

import Link from 'next/link'
import PhotoBrowser, { type BrowserPhoto } from '@/components/PhotoBrowser'
import type { GalleryItem } from '@/lib/types'

type Props = {
  images: GalleryItem[]
  title: string
  shopHref?: string
}

/** Collection page: swipe through every photo, then open more of the grid as needed. */
export default function CategoryGallery({ images, title, shopHref }: Props) {
  const photos: BrowserPhoto[] = images.map((item, index) => ({
    id: `${item.src}-${index}`,
    src: item.src,
    alt: item.alt || title,
    href: shopHref,
    hrefLabel: 'Shop',
  }))

  return (
    <>
      <PhotoBrowser photos={photos} />
      {shopHref && photos.length > 0 && (
        <div className="text-center mt-16 md:mt-20">
          <Link
            href="/contact"
            className="inline-block text-[11px] uppercase tracking-[0.22em] font-sans text-[#1a1a1a] hover:opacity-55 transition"
          >
            Inquire in the showroom →
          </Link>
        </div>
      )}
    </>
  )
}
