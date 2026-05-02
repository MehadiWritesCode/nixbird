import { getNewArrivals } from '@/lib/queries/products'
import NewArrivals from '@/components/sections/NewArrivals'
import HeroSection from '@/components/sections/Hero'
import BrandStory from '@/components/sections/BrandStory'
import TrustBar from '../../components/sections/TrustBar'


export default async function Home() {
  const newArrivals = await getNewArrivals(8)

  return (
    <main>
      <HeroSection />
      <div id="new-arrivals">
        <NewArrivals products={newArrivals} />
        <BrandStory/>
        <TrustBar/>
      </div>
    </main>
  )
}
