import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { sizedImage } from '@/lib/publicImages'
import { client } from '@/sanity/client'
import { categoryBySlugQuery } from '@/sanity/queries'
import type { Category } from '@/lib/types'

export const revalidate = 60

const DEFAULT_CUSTOM_PHOTOS = [
  {
    src: 'https://cdn.sanity.io/images/p3lp3hwm/production/d21af07d771cd3904f9edb0012f6fa2c2b9a84c1-1811x868.png',
    alt: 'Custom sofa and living room seating',
  },
  {
    src: 'https://cdn.sanity.io/images/p3lp3hwm/production/f8908d950d97a5e5d5382daa0e4bd1c2acc64494-1086x1448.png',
    alt: 'Custom bedroom suite',
  },
  {
    src: 'https://cdn.sanity.io/images/p3lp3hwm/production/72365f92a8f6d66de45a8f95808071fb0a361cc8-1312x1199.png',
    alt: 'Custom dining set',
  },
  {
    src: 'https://cdn.sanity.io/images/p3lp3hwm/production/291fe3f548d8421fd6f1d7dc3b813ba82a31c22f-1448x1086.png',
    alt: 'Custom recliner seating',
  },
] as const

export const metadata = {
  title: 'Custom Furniture | Myy Space Furniture',
  description:
    'Design custom furniture with fabric, color, and size options at Myy Space Furniture in Roseville, CA.',
}

async function getCustomCategory(): Promise<Category | null> {
  try {
    return await client.fetch<Category | null>(categoryBySlugQuery, { slug: 'custom' })
  } catch (error) {
    console.error('Sanity custom category fetch failed, using fallback', error)
    return null
  }
}

export default async function CustomPage() {
  const category = await getCustomCategory()
  const sanityPhotos = (category?.gallery || []).filter((item) => item?.src)
  const photos = sanityPhotos.length > 0 ? sanityPhotos : [...DEFAULT_CUSTOM_PHOTOS]
  const title = category?.title || 'Custom'
  const subtitle =
    category?.subtitle ||
    'Choose fabric, color, and size — we build furniture that fits your home perfectly.'

  return (
    <>
      <Header />
      <main className="bg-[#f8f6f3]">
        <div className="text-center px-6 pt-16 md:pt-24 pb-10 md:pb-14">
          <p className="text-[12px] uppercase tracking-[0.22em] text-[#1a1a1a]/75 mb-4 font-sans font-medium">
            Made for you
          </p>
          <h1 className="font-serif text-5xl md:text-7xl font-light tracking-wide">{title}</h1>
          <p className="mt-5 max-w-xl mx-auto text-sm md:text-base text-[#1a1a1a]/75 font-light leading-relaxed">
            {subtitle}
          </p>
          <Link
            href="/contact"
            className="mt-8 inline-flex items-center gap-2 bg-[#8B6B56] hover:bg-[#7a5c49] text-white text-[12px] uppercase tracking-[0.16em] font-sans font-medium px-7 py-3.5 transition-colors duration-300"
          >
            Start Your Custom Order
            <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="max-w-[1400px] mx-auto px-4 md:px-6 pb-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {photos.map((photo, index) => (
              <div
                key={`${photo.src}-${index}`}
                className="relative aspect-[4/5] overflow-hidden bg-[#e8e0d8]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sizedImage(photo.src, 900)}
                  alt={photo.alt || title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>

        <section className="max-w-3xl mx-auto px-6 pb-20 md:pb-28 text-center">
          <div className="grid sm:grid-cols-2 gap-6 text-left sm:text-center">
            {[
              'Choose your fabric',
              'Select your color',
              'Custom sizes',
              'Unique designs',
            ].map((label) => (
              <p
                key={label}
                className="text-[14px] uppercase tracking-[0.14em] font-sans font-medium text-[#2c241c]"
              >
                {label}
              </p>
            ))}
          </div>
          <p className="mt-10 text-[15px] text-[#1a1a1a]/75 font-light leading-relaxed">
            Visit our Roseville showroom or send a message — our team will help you design the
            piece you have in mind.
          </p>
          <Link
            href="/contact"
            className="mt-8 inline-flex items-center gap-2 border border-[#2c241c]/20 hover:border-[#8B6B56] text-[#2c241c] text-[12px] uppercase tracking-[0.16em] font-sans font-medium px-7 py-3.5 transition-colors"
          >
            Contact Us
            <span aria-hidden>→</span>
          </Link>
        </section>
      </main>
      <Footer />
    </>
  )
}
