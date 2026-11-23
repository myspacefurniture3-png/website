'use client'

import { useMemo, useState, useTransition } from 'react'
import Link from 'next/link'
import PhotoBrowser, { type BrowserPhoto } from '@/components/PhotoBrowser'

export type GalleryProduct = {
  id: string
  src: string
  title: string
  categorySlug: string
  categoryLabel: string
}

type Props = {
  products: GalleryProduct[]
  filters: { slug: string; label: string }[]
  totals: { slug: string; label: string; count: number }[]
}

export default function GalleryExplorer({ products, filters, totals }: Props) {
  const [activeFilter, setActiveFilter] = useState('all')
  const [, startTransition] = useTransition()

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: 0 }
    for (const item of totals) {
      map[item.slug] = item.count
      map.all += item.count
    }
    return map
  }, [totals])

  const visible = useMemo(() => {
    return products.filter((item) => activeFilter === 'all' || item.categorySlug === activeFilter)
  }, [products, activeFilter])

  const photos: BrowserPhoto[] = visible.map((item) => ({
    id: item.id,
    src: item.src,
    alt: item.title,
    href: `/${item.categorySlug}`,
    hrefLabel: `Shop ${item.categoryLabel}`,
  }))

  const collectionTotal = counts.all || 0
  const activeCount = activeFilter === 'all' ? collectionTotal : counts[activeFilter] || 0

  return (
    <>
      <div className="max-w-6xl mx-auto px-6 mb-8 md:mb-10 text-center">
        <p className="text-[12px] uppercase tracking-[0.18em] font-sans text-[#1a1a1a]">
          {collectionTotal} {collectionTotal === 1 ? 'piece' : 'pieces'} across all collections
        </p>
        <p className="mt-3 text-[11px] uppercase tracking-[0.14em] font-sans text-[#1a1a1a]/65">
          {totals.map((item, index) => (
            <span key={item.slug}>
              {index > 0 ? ' · ' : ''}
              {item.label} {item.count}
            </span>
          ))}
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-6 mb-10 md:mb-14">
        <div className="overflow-x-auto border-y border-black/15 py-5 [scrollbar-width:none]">
          <div className="flex w-max min-w-full flex-nowrap items-center justify-center gap-x-4 md:gap-x-5 xl:gap-x-6">
          <button
            type="button"
            onClick={() => startTransition(() => setActiveFilter('all'))}
            className={`shrink-0 whitespace-nowrap text-[11px] md:text-[12px] uppercase tracking-[0.12em] xl:tracking-[0.16em] font-sans font-medium transition ${
              activeFilter === 'all'
                ? 'text-[#1a1a1a] underline underline-offset-8 decoration-black/80'
                : 'text-[#1a1a1a]/75 hover:text-[#1a1a1a]'
            }`}
          >
            All ({collectionTotal})
          </button>
          {filters.map((filter) => (
            <button
              key={filter.slug}
              type="button"
              onClick={() => startTransition(() => setActiveFilter(filter.slug))}
              className={`shrink-0 whitespace-nowrap text-[11px] md:text-[12px] uppercase tracking-[0.12em] xl:tracking-[0.16em] font-sans font-medium transition ${
                activeFilter === filter.slug
                  ? 'text-[#1a1a1a] underline underline-offset-8 decoration-black/80'
                  : 'text-[#1a1a1a]/75 hover:text-[#1a1a1a]'
              }`}
            >
              {filter.label} ({counts[filter.slug] || 0})
            </button>
          ))}
          </div>
        </div>
      </div>

      <PhotoBrowser
        key={activeFilter}
        photos={photos}
        emptyLabel="No pieces in this collection yet."
      />

      {activeFilter !== 'all' && activeCount > 0 && (
        <div className="text-center mt-16 md:mt-20">
          <Link
            href={`/${activeFilter}`}
            className="inline-block text-[11px] uppercase tracking-[0.22em] font-sans text-[#1a1a1a] hover:opacity-55 transition"
          >
            View the entire collection →
          </Link>
        </div>
      )}
    </>
  )
}
