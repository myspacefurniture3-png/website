import Header from '@/components/Header'
import Footer from '@/components/Footer'
import GoogleReviews from '@/components/GoogleReviews'
import HomeHeroCinema from '@/components/HomeHeroCinema'
import HomeCollections from '@/components/HomeCollections'
import {
  PromoBanner,
  CustomFurnitureBanner,
  ServiceHighlights,
  ShowroomSection,
  WhyChooseUs,
} from '@/components/HomePromoSections'
import { getCategories } from '@/sanity/fetch'
import { collectionImages } from '@/lib/publicImages'

export const revalidate = 60

export default async function Home() {
  const categories = await getCategories()
  const counts = Object.fromEntries(
    categories.map((category) => [category.slug, collectionImages(category).length])
  )
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0)

  return (
    <>
      <Header />
      <HomeHeroCinema />
      <PromoBanner />
      <main>
        <CustomFurnitureBanner />
        <HomeCollections counts={counts} total={total} />
        <ServiceHighlights />
        <WhyChooseUs />
        <GoogleReviews />
        <ShowroomSection />
      </main>
      <Footer />
    </>
  )
}
