import Footer from "@/components/layout/Footer"
import Navbar from "@/components/layout/navbar/Navbar"
import { getCategoriesByGender } from '@/lib/queries/categories'

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode
}) {

  const menCategories = await getCategoriesByGender('men');

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar menCategories={menCategories}/>
      <main className="flex-1">{children}</main>
       <Footer />
    </div>
  )
}
