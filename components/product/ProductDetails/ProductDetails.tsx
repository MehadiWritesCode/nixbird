"use client";

import { useEffect } from "react";
import { Product } from "@/lib/queries/products";

import ProductBreadcrumb from "../ui/ProductBreadcrumb";
import ProductImageGallery from "./ProductImageGallery";
import ProductInfo from "./ProductInfo";
import ImageZoomModal from "../ui/ImageZoomModal";
import SizeGuideDrawer from "../ui/SizeguideDrawer";
import { useServerTrack } from "@/components/tracking/hooks/useServerTrack";
import { useProductDetail } from "../hooks/useProductDetail";
import ReviewSection from "./ReviewSection";
import { ROUTES } from "@/constants/routes";

type Props = {
  product: Product;
  canonicalUrl?: string;
};

export default function ProductDetail({ product, canonicalUrl }: Props) {
  const { track } = useServerTrack();

  const {
    selectedSize,
    setSelectedSize,
    selectedColor,
    setSelectedColor,
    selectedImage,
    setSelectedImage,
    openAccordion,
    sizeErrorMsg,
    setSizeErrorMsg,
    zoomOpen,
    setZoomOpen,
    sizeGuideOpen,
    setSizeGuideOpen,
    sliderRef,
    category,
    wishlisted,
    images,
    sizes,
    colorsForSize,
    hasDiscount,
    discountPercent,
    totalStock,
    getSizeStock,
    getCartQty,
    handlePrev,
    handleNext,
    pauseAutoPlay,
    resumeAutoPlay,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    handleAddToCart,
    handleBuyNow,
    toggleWishlist,
    toggleAccordion,
  } = useProductDetail(product);

  useEffect(() => {
    track("ViewContent", {
      customData: {
        contentIds: [product.id],
        contentName: product.name,
        contentType: "product",
        value: product.price,
        currency: "BDT",
      },
    });
  }, [product.id, track]);

  const departmentSlug = category?.departments?.slug ?? "clothing";
  const gender = category?.gender ?? "";

  return (
    <>
      <SizeGuideDrawer
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        categorySlug={category?.slug ?? ""}
        categoryName={category?.name ?? ""}
      />

      {zoomOpen && images.length > 0 && (
        <ImageZoomModal
          images={images}
          currentIndex={selectedImage}
          productName={product.name}
          onClose={() => setZoomOpen(false)}
          onNext={handleNext}
          onPrev={handlePrev}
          onThumbClick={(i) => setSelectedImage(i)}
        />
      )}

      <div className="w-full bg-white">
        {/* Breadcrumb — has its own padding */}
        <div className="px-4 lg:px-16 xl:px-24 pt-8 pb-4">
          <ProductBreadcrumb
            items={[
              { label: "Home", href: ROUTES.home },
              {
                label: gender,
                href: ROUTES.department(departmentSlug, gender),
              },
              ...(category
                ? [
                    {
                      label: category.name,
                      href: ROUTES.category(
                        departmentSlug,
                        gender,
                        category.slug,
                      ),
                    },
                  ]
                : []),
              { label: product.name },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[480px_1fr] lg:gap-16 lg:px-16 xl:px-24 items-start">
          {/* Image — full bleed on mobile, sticky on desktop */}
          <div className="lg:sticky lg:top-8">
            <ProductImageGallery
              images={images}
              productName={product.name}
              selectedImage={selectedImage}
              sliderRef={sliderRef}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
              onZoomOpen={() => setZoomOpen(true)}
              onPrev={handlePrev}
              onNext={handleNext}
              onDotClick={(i) => {
                setSelectedImage(i);
                pauseAutoPlay();
                setTimeout(resumeAutoPlay, 6000);
              }}
              pauseAutoPlay={pauseAutoPlay}
              resumeAutoPlay={resumeAutoPlay}
            />
          </div>

          {/* Info — has its own padding on mobile */}
          <div className="px-4 lg:px-0 py-6 lg:py-0">
            <ProductInfo
              product={product}
              category={category}
              selectedSize={selectedSize}
              sizes={sizes}
              sizeErrorMsg={sizeErrorMsg}
              getSizeStock={getSizeStock}
              getCartQty={getCartQty}
              onSelectSize={(size) => {
                setSelectedSize(size === "" ? null : size);
                setSizeErrorMsg("");
              }}
              onSizeGuideOpen={() => setSizeGuideOpen(true)}
              selectedColor={selectedColor}
              colorsForSize={colorsForSize}
              onSelectColor={(color) => {
                setSelectedColor(color === "" ? null : color);
                setSizeErrorMsg("");
              }}
              totalStock={totalStock}
              wishlisted={wishlisted}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
              onToggleWishlist={toggleWishlist}
              openAccordion={openAccordion}
              onToggleAccordion={toggleAccordion}
              hasDiscount={hasDiscount}
              discountPercent={discountPercent}
              canonicalUrl={canonicalUrl}
            />
          </div>
        </div>

        <div className="px-4 lg:px-16 xl:px-24 py-12 border-t border-stone-100">
          <ReviewSection productId={product.id} />
        </div>
      </div>

      <style jsx global>{`
        @keyframes progress {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
      `}</style>
    </>
  );
}
