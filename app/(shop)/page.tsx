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
import { getFeaturedProducts, getNewArrivals } from "@/lib/queries/products";
import {
  getDepartments,
  getCategoriesByDepartmentAndGender,
} from "@/lib/queries/categories";
import { DepartmentWithCategories } from "@/app/(shop)/layout";
import HeroSection from "@/components/home/Hero";
import BrandStory from "@/components/home/ui/BrandStory";
import TrustBar from "@/components/home/ui/TrustBar";
import NewArrivals from "@/components/home/NewArrivals";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import ProductSectionSkeleton from "@/components/home/ui/ProductSectionSkeleton";
import ProductSectionError from "@/components/home/ui/ProductSectionError";
import ProductSectionEmpty from "@/components/home/ui/ProductSectionEmpty";
import ErrorBoundary from "@/components/home/ui/ErrorBoundary";
import FeaturedCategories from "../../components/home/ui/FeaturedCategories";

// ── Timeout helper ─────────────────────────────────────────────────────────────
function withTimeout<T>(promise: Promise<T>, ms = 5000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Query timed out after ${ms}ms`)), ms),
    ),
  ]);
}

// ── Async loader components ────────────────────────────────────────────────────

async function NewArrivalsLoader() {
  const products = await withTimeout(getNewArrivals(8));
  if (!products?.length)
    return (
      <ProductSectionEmpty message="No new arrivals yet. Check back soon!" />
    );
  return <NewArrivals products={products} />;
}

async function FeaturedProductsLoader() {
  const products = await withTimeout(getFeaturedProducts());
  if (!products?.length)
    return (
      <ProductSectionEmpty message="No featured products at the moment." />
    );
  return <FeaturedProducts products={products} />;
}

// ── Page ───────────────────────────────────────────────────────────────────────

export default async function Home() {
  // ✅ Fetch departments with categories for FeaturedCategories
  // layout.tsx already does this for Navbar — we reuse the same pattern here.
  // Next.js automatically deduplicates identical fetch/query calls within the
  // same render pass, so there's no extra DB round-trip.
  const departments = await getDepartments();
  const departmentsWithCategories: DepartmentWithCategories[] =
    await Promise.all(
      departments.map(async (dept) => {
        const [menCategories, womenCategories] = await Promise.all([
          getCategoriesByDepartmentAndGender(dept.slug, "men"),
          getCategoriesByDepartmentAndGender(dept.slug, "women"),
        ]);
        return { ...dept, menCategories, womenCategories };
      }),
    );

  return (
    <main>
      <HeroSection />

      {/* Dynamic — renders whatever departments exist in DB */}
      <FeaturedCategories departments={departmentsWithCategories} />

      <div id="new-arrivals">
        <ErrorBoundary
          fallback={
            <ProductSectionError message="Couldn't load new arrivals. Please refresh." />
          }
        >
          <Suspense fallback={<ProductSectionSkeleton />}>
            <NewArrivalsLoader />
          </Suspense>
        </ErrorBoundary>

        <ErrorBoundary
          fallback={
            <ProductSectionError message="Couldn't load featured products. Please refresh." />
          }
        >
          <Suspense fallback={<ProductSectionSkeleton />}>
            <FeaturedProductsLoader />
          </Suspense>
        </ErrorBoundary>

        <BrandStory />
        <TrustBar />
      </div>
    </main>
  );
}
