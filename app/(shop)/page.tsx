import { getNewArrivals } from '@/lib/queries/products'
import NewArrivals from '@/components/sections/NewArrivals'
import HeroSection from '@/components/sections/Hero'


export default async function Home() {
  const newArrivals = await getNewArrivals(8)

  return (
    <main>
      <HeroSection />
      <div id="new-arrivals">
        <NewArrivals products={newArrivals} />
      </div>
    </main>
  )
}
