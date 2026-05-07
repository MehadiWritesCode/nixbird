export const revalidate = 3600
import { getFeaturedProducts, getNewArrivals } from '@/lib/queries/products'
import NewArrivals from '@/components/sections/NewArrivals'
import HeroSection from '@/components/sections/Hero'
import BrandStory from '@/components/sections/BrandStory'
import TrustBar from '@/components/sections/TrustBar'
import FeaturedProducts from '../../components/sections/FeaturedProducts'


export default async function Home() {
  const newArrivals = await getNewArrivals(8)
  const featuredProducts = await getFeaturedProducts();

  return (
    <main>
      <HeroSection />
      <div id="new-arrivals">
        <NewArrivals products={newArrivals} />
        <FeaturedProducts products={featuredProducts}/>
        <BrandStory/>
        <TrustBar/>
      </div>
    </main>
  )
}
