/**
 * app/[gender]/[category]/[slug]/page.tsx
 *
 * Fixes vs original:
 *   ✓ SimilarProductsSection logs errors instead of silently swallowing them
 *   ✓ canonicalUrl constructed server-side and forwarded to ProductDetail
 *     (so ShareButton never falls back to an empty string on first render)
 *   ✓ generateStaticParams guards against products with missing category slug
 */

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

// ─── Similar products (async server component) ────────────────────────────────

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
  } catch (err) {
    // Log for observability; degrade gracefully in UI
    console.error(
      `[SimilarProductsSection] Failed to fetch similar products for product=${productId}:`,
      err,
    );
    return null;
  }

  if (!similarProducts?.length) return null;
  return <SimilarProducts products={similarProducts} />;
}

// ─── Static params ────────────────────────────────────────────────────────────

export async function generateStaticParams() {
  const products = await getAllProducts();

  return products
    .filter(
      // Guard: skip products with missing route segments
      (p) => p.gender && p.categories?.slug && p.slug,
    )
    .map((product) => ({
      gender: product.gender,
      category: product.categories!.slug,
      slug: product.slug,
    }));
}

// ─── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};

  const title = product.name;
  const description = product.description?.trim()
    ? product.description
    : `Shop ${product.name} at Nixbird — premium minimal fashion from Bangladesh.`;

  const toOgUrl = (url: string) =>
    url.replace("/upload/", "/upload/w_1200,h_630,c_pad,b_white,f_jpg,q_80/");

  const ogImage = product.images?.[0]
    ? {
        url: toOgUrl(product.images[0]),
        width: 1200,
        height: 630,
        alt: product.name,
      }
    : {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Nixbird — Premium Minimal Fashion",
      };

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "Nixbird",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage.url],
    },
  };
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function ProductPage({ params }: Props) {
  const { slug, gender, category } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  // Build canonical URL server-side so ShareButton never starts with ""
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nixbird.com";
  const canonicalUrl = `${baseUrl}/${gender}/${category}/${slug}`;

  return (
    <div className="bg-white">
      <ProductDetail product={product} canonicalUrl={canonicalUrl} />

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
