export const revalidate = 3600;

import { Suspense } from "react";
import { getFeaturedProducts, getNewArrivals } from "@/lib/queries/products";
import HeroSection from "@/components/sections/Hero";
import BrandStory from "@/components/sections/BrandStory";
import TrustBar from "@/components/sections/TrustBar";
import NewArrivals from "@/components/sections/NewArrivals";
import FeaturedProducts from "@/components/sections/FeaturedProducts";
import ProductSectionSkeleton from "@/components/ui/LandingPage/ProductSectionSkeleton";
import ProductSectionError from "@/components/ui/LandingPage/ProductSectionError";
import ProductSectionEmpty from "@/components/ui/LandingPage/ProductSectionEmpty";
import ErrorBoundary from "@/components/ui/LandingPage/ErrorBoundary";

// ── Timeout helper ─────────────────────────────────────────────────────────────
// Prevents infinite skeleton if DB or network is slow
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
  // throws on timeout — caught by ErrorBoundary
  const products = await withTimeout(getNewArrivals(8));

  if (!products?.length) {
    return (
      <ProductSectionEmpty message="No new arrivals yet. Check back soon!" />
    );
  }

  return <NewArrivals products={products} />;
}

async function FeaturedProductsLoader() {
  const products = await withTimeout(getFeaturedProducts());

  if (!products?.length) {
    return (
      <ProductSectionEmpty message="No featured products at the moment." />
    );
  }

  return <FeaturedProducts products={products} />;
}

// ── Page ───────────────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <main>
      {/* Hero renders immediately — no data dependency */}
      <HeroSection />

      <div id="new-arrivals">
        {/*
         * ErrorBoundary  → catches loader errors and shows error UI
         * Suspense        → shows skeleton while loader is pending
         * Both sections fetch in parallel — neither waits for the other
         */}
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
