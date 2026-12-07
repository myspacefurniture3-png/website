'use client'

import Link from 'next/link'
import { MAIN_CATEGORIES } from '@/lib/catalog'
import { sizedImage } from '@/lib/publicImages'

type ShopCategory = {
  title: string
  href: string
  image: string
  slug: string
}

const SHOP_BY_CATEGORY: ShopCategory[] = MAIN_CATEGORIES.flatMap((item): ShopCategory[] => {
  if ('children' in item && item.children?.length) {
    return item.children.map((child) => ({
      title: child.title,
      href: child.href,
      image: item.image,
      slug: item.slug,
    }))
  }
  return [
    {
      title: item.title,
      href: item.href,
      image: item.image,
      slug: item.slug,
    },
  ]
})

function CategoryTile({
  title,
  href,
  image,
  count,
  aspect = 'aspect-[4/3]',
  motionIndex,
  wide = false,
}: {
  title: string
  href: string
  image: string
  count?: number
  aspect?: string
  motionIndex?: number
  wide?: boolean
}) {
  const driftClass =
    motionIndex === undefined
      ? ''
      : motionIndex % 2 === 0
        ? 'category-kenburns'
        : 'category-kenburns category-kenburns-alt'

  return (
    <Link
      href={href}
      className={`category-tile category-tile-enter group block text-center ${
        wide ? 'col-span-2 md:col-span-1 max-w-sm mx-auto w-full md:max-w-none' : ''
      }`}
      style={motionIndex === undefined ? undefined : { animationDelay: `${motionIndex * 80}ms` }}
    >
      <div className={`relative ${aspect} overflow-hidden rounded-2xl bg-[#e8e0d8] shadow-sm`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={sizedImage(image, 900)}
          alt={title}
          className={`absolute inset-0 h-full w-full object-cover ${driftClass}`}
          style={motionIndex === undefined ? undefined : { animationDelay: `${motionIndex * -3.5}s` }}
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-[#2c241c]/0 transition-colors duration-500 group-hover:bg-[#2c241c]/15" />
      </div>
      <p className="mt-3.5 text-[14px] md:text-[15px] font-sans font-medium text-[#2c241c] tracking-wide group-hover:text-[#8B6B56] transition-colors">
        {title}
      </p>
      {typeof count === 'number' && (
        <p className="mt-1 text-[12px] font-sans text-[#2c241c]/65">
          {count} {count === 1 ? 'piece' : 'pieces'}
        </p>
      )}
    </Link>
  )
}

export default function HomeCollections({
  counts = {},
  total = 0,
}: {
  counts?: Record<string, number>
  total?: number
}) {
  const shopItems = SHOP_BY_CATEGORY

  return (
    <>
      <section className="bg-white py-16 md:py-24">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-10">
          <div className="flex items-end justify-between gap-4 mb-10 md:mb-12">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl lg:text-[2.75rem] text-[#2c241c] font-light tracking-tight">
                Shop Our Popular Categories
              </h2>
              {total > 0 && (
                <p className="mt-2 text-[13px] font-sans text-[#2c241c]/65">
                  {total} pieces across all collections
                </p>
              )}
            </div>
            <Link
              href="/gallery"
              className="shrink-0 text-[12px] uppercase tracking-[0.16em] font-sans font-medium text-[#8B6B56] hover:text-[#7a5c49] transition-colors mb-1"
            >
              Explore All →
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-6">
            {shopItems.map((item, index) => (
              <CategoryTile
                key={item.title}
                title={item.title}
                href={item.href}
                image={item.image}
                count={counts[item.slug]}
                motionIndex={index}
                wide={shopItems.length % 2 === 1 && index === shopItems.length - 1}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
