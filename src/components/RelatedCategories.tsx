import Link from 'next/link'
import { sizedImage } from '@/lib/publicImages'

export type RelatedCategoryItem = {
  title: string
  href: string
  image: string
  count: number
}

export default function RelatedCategories({ items }: { items: RelatedCategoryItem[] }) {
  if (!items.length) return null

  return (
    <section className="bg-white py-16 md:py-24">
      <div className="mx-auto max-w-[1400px] px-6 sm:px-8 lg:px-10">
        <div className="mb-10 text-center md:mb-12">
          <p className="mb-3 text-[12px] uppercase tracking-[0.22em] font-sans font-medium text-[#1a1a1a]/70">
            Keep browsing
          </p>
          <h2 className="font-serif text-3xl font-light tracking-tight text-[#2c241c] md:text-4xl">
            Related Categories
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-5 md:gap-6 lg:grid-cols-4">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className="category-tile group block text-center">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#e8e0d8] shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sizedImage(item.image, 900)}
                  alt={item.title}
                  className="absolute inset-0 h-full w-full object-cover category-kenburns"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-0 bg-[#2c241c]/0 transition-colors duration-500 group-hover:bg-[#2c241c]/15" />
              </div>
              <p className="mt-3.5 text-[14px] font-sans font-medium tracking-wide text-[#2c241c] transition-colors group-hover:text-[#8B6B56] md:text-[15px]">
                {item.title}
              </p>
              <p className="mt-1 text-[12px] font-sans text-[#2c241c]/65">
                {item.count} {item.count === 1 ? 'piece' : 'pieces'}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
