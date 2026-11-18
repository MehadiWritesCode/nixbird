/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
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
import SimilarProducts from "@/components/product/ProductDetails/bottom/SimilarProducts";
import SimilarProductsSkeleton from "@/components/product/ui/SimilarProductSkeleton";
import RecentlyViewed from "@/components/product/ProductDetails/bottom/RecentlyViewed";
import ProductFloatingContact from "@/components/product/ui/ProductFloatingContact";
import ScrollAnchor from "@/components/product/ProductDetails/bottom/ScrollAnchor";

type Props = {
  params: Promise<{
    department: string;
    gender: string;
    category: string;
    slug: string;
  }>;
};

// ─── Similar products (async server component) ────────────────────────────────

async function SimilarProductsSection({
  categorySlug,
  gender,
  productId,
  currentPrice,
}: {
  categorySlug: string;
  gender: string;
  productId: string;
  currentPrice: number;
}) {
  let similarProducts = null;
  try {
    similarProducts = await getSimilarProducts(
      categorySlug,
      gender as "men" | "women",
      productId,
    );
  } catch (err) {
    console.error(
      `[SimilarProductsSection] Failed for product=${productId}:`,
      err,
    );
    return null;
  }

  if (!similarProducts?.length) return null;
  return (
    <SimilarProducts products={similarProducts} currentPrice={currentPrice} />
  );
}

// ─── Static params ────────────────────────────────────────────────────────────

export async function generateStaticParams() {
  const products = await getAllProducts();

  return products
    .filter(
      (p) =>
        p.slug &&
        p.categories?.slug &&
        p.categories?.gender &&
        p.categories?.departments?.slug,
    )
    .map((p) => ({
      department: p.categories!.departments!.slug,
      gender: p.categories!.gender,
      category: p.categories!.slug,
      slug: p.slug,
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
  const { department, gender, category, slug } = await params;

  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nixbird.com";
  const canonicalUrl = `${baseUrl}/${department}/${gender}/${category}/${slug}`;

  return (
    <div className="bg-white">
      <ScrollAnchor />
      <ProductDetail product={product} canonicalUrl={canonicalUrl} />
      <ProductFloatingContact
        name={product.name}
        url={canonicalUrl}
        price={product.price}
      />
      <Suspense fallback={<SimilarProductsSkeleton />}>
        <SimilarProductsSection
          categorySlug={product.categories?.slug ?? ""}
          gender={gender}
          productId={product.id}
          currentPrice={product.discount_price ?? product.price}
        />
      </Suspense>

      <RecentlyViewed currentProductId={product.id} />
    </div>
  );
}
