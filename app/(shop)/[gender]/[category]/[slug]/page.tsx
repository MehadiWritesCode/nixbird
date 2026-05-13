export const revalidate = 3600;

import { Suspense } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllProducts,
  getProductBySlug,
  getSimilarProducts,
} from "@/lib/queries/products";
import ProductDetail from "@/components/product/ProductDetails/ProductDetails";
import SimilarProducts from "@/components/product/ProductDetails/SimilarProducts";
import SimilarProductsSkeleton from "@/components/product/ProductDetails/SimilarProductSkeleton";
import RecentlyViewed from "@/components/product/ProductDetails/RecentlyViewed";

type Props = {
  params: Promise<{ gender: string; category: string; slug: string }>;
};

async function SimilarProductsSection({
  categorySlug,
  gender,
  productId,
}: {
  categorySlug: string;
  gender: string;
  productId: string;
}) {
  let similarProducts = null;

  try {
    similarProducts = await getSimilarProducts(categorySlug, gender, productId);
  } catch {
    return null;
  }

  if (!similarProducts?.length) return null;
  return <SimilarProducts products={similarProducts} />;
}

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((product) => ({
    gender: product.gender,
    category: product.categories?.slug,
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};

  return {
    title: product.name,
    description: product.description ?? `Shop ${product.name} at Nixbird.`,
    openGraph: {
      title: product.name,
      description: product.description ?? `Shop ${product.name} at Nixbird.`,
      images: product.images?.[0] ? [{ url: product.images[0] }] : [],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <div className="bg-white">
      <ProductDetail product={product} />

      <Suspense fallback={<SimilarProductsSkeleton />}>
        <SimilarProductsSection
          categorySlug={product.categories?.slug ?? ""}
          gender={product.gender}
          productId={product.id}
        />
      </Suspense>

      <Suspense fallback={null}>
        <RecentlyViewed currentProductId={product.id} />
      </Suspense>
    </div>
  );
}
