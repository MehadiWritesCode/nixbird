import { NextRequest, NextResponse } from 'next/server'
import { searchProducts } from '@/lib/queries/products'

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q') ?? ''

  if (!query.trim()) {
    return NextResponse.json([])
  }

  const products = await searchProducts(query)
  return NextResponse.json(products)
}
