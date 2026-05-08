import { NextRequest, NextResponse } from 'next/server'
import { searchProducts, getProductsByGender, getProductsByCategory } from '@/lib/queries/products'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl

  const query    = searchParams.get('q') ?? ''
  const gender   = searchParams.get('gender') ?? ''
  const page     = parseInt(searchParams.get('page') ?? '1', 10)
  const limit    = parseInt(searchParams.get('limit') ?? '20', 10)
  const category = searchParams.get('category') ?? ''

  // Search request
  if (query.trim()) {
    const products = await searchProducts(query)
    return NextResponse.json(products)
  }

  // Pagination request (from ProductGrid infinite scroll)
  if (gender) {
    if (category) {
      const { products } = await getProductsByCategory(gender, category, page, limit)
      return NextResponse.json({ products })
    } else {
      const { products } = await getProductsByGender(gender, page, limit)
      return NextResponse.json({ products })
    }
  }

  return NextResponse.json([])
}
