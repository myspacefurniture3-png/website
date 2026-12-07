import { notFound } from 'next/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import CategoryGallery from '@/components/CategoryGallery'
import RelatedCategories from '@/components/RelatedCategories'
import { getCategories, getCategoryBySlug } from '@/sanity/fetch'
import { collectionImages } from '@/lib/publicImages'
import { MAIN_CATEGORIES, filterSofaSectionalGallery } from '@/lib/catalog'

export const revalidate = 60

export const metadata = {
  title: 'Sectionals | Myy Space Furniture',
  description: 'Explore leather and fabric sectionals at Myy Space Furniture in Roseville, CA.',
}

export default async function SectionalsPage() {
  const category = await getCategoryBySlug('sofas-sectionals')
  if (!category) notFound()

  const images = filterSofaSectionalGallery(collectionImages(category), 'sectionals')
  const countLabel = `${images.length} ${images.length === 1 ? 'piece' : 'pieces'}`
  const categories = await getCategories()
  const related = categories
    .filter((item) => item.slug && item.slug !== 'sofas-sectionals')
    .map((item) => {
      const featured = MAIN_CATEGORIES.find((entry) => entry.slug === item.slug)
      const photos = collectionImages(item)
      return {
        title: item.title,
        href: `/${item.slug}`,
        image: featured?.image || photos[0]?.src || '',
        count: photos.length,
      }
    })
    .filter((item) => item.image)

  return (
    <>
      <Header />
      <main className="bg-[#f8f6f3]">
        <div className="text-center px-6 pt-16 md:pt-24 pb-10 md:pb-14">
          <p className="text-[12px] uppercase tracking-[0.22em] text-[#1a1a1a]/75 mb-4 font-sans font-medium">
            Collection
          </p>
          <h1 className="font-serif text-5xl md:text-7xl font-light tracking-wide">Sectionals</h1>
          <p className="mt-5 max-w-xl mx-auto text-sm md:text-base text-[#1a1a1a]/75 font-light leading-relaxed">
            Leather and fabric sectionals for lived-in living rooms.
          </p>
          <p className="mt-5 text-[12px] uppercase tracking-[0.18em] font-sans text-[#1a1a1a]/75">
            {countLabel}
          </p>
          <p className="mt-4">
            <a
              href="/sofas"
              className="text-[12px] uppercase tracking-[0.16em] font-sans text-[#8B6B56] hover:opacity-70 transition"
            >
              Looking for sofas? →
            </a>
          </p>
        </div>
        <div className="px-2 md:px-4 pb-16 md:pb-20">
          <CategoryGallery images={images} title="Sectionals" shopHref="/sectionals" />
        </div>
        <RelatedCategories items={related} />
      </main>
      <Footer />
    </>
  )
}
