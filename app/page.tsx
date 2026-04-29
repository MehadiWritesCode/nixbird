import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import { getNewArrivals } from "@/lib/queries/newarrival";
import NewArrivals from "@/components/layout/NewArrivals";
import HeroSection from "@/components/layout/Hero";

export default async function Home(){
  const newArrivals = await getNewArrivals(8)

  return(
    <>
    <Navbar/>
    <HeroSection/>
     <NewArrivals products={newArrivals} />
    <Footer/>
    </>
  )
}
