"use client";

/**
 * ProductDetail
 *
 * Fixes vs original:
 *   ✓ Accepts `canonicalUrl` from the server page and forwards it to
 *     any sharing surface (e.g. ShareButton inside ProductInfo), so the
 *     URL is never an empty string on first render.
 */

import { Product } from "@/lib/queries/products";
import { useProductDetail } from "@/hooks/useProductDetail";
import ProductBreadcrumb from "./ProductBreadcrumb";
import ProductImageGallery from "./ProductImageGallery";
import ProductInfo from "./ProductInfo";
import ImageZoomModal from "./ImageZoomModal";
import SizeGuideDrawer from "../../ui/SizeguideDrawer";

type Props = {
  product: Product;
  /** Absolute canonical URL, server-provided. Passed down to sharing UI. */
  canonicalUrl?: string;
};

export default function ProductDetail({ product, canonicalUrl }: Props) {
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
    isAutoPlaying,
    sliderWidth,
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

      <div className="w-full px-4 lg:px-16 xl:px-24 py-8 bg-white">
        <ProductBreadcrumb product={product} category={category} />

        <div className="grid grid-cols-1 lg:grid-cols-[480px_1fr] gap-8 lg:gap-16 items-start">
          <div className="flex flex-col gap-2 lg:sticky lg:top-8">
            <ProductImageGallery
              images={images}
              productName={product.name}
              selectedImage={selectedImage}
              isAutoPlaying={isAutoPlaying}
              sliderWidth={sliderWidth}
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

          <ProductInfo
            product={product}
            category={category}
            selectedSize={selectedSize}
            sizes={sizes}
            sizeErrorMsg={sizeErrorMsg}
            getSizeStock={getSizeStock}
            getCartQty={getCartQty}
            onSelectSize={(size) => {
              setSelectedSize(size);
              setSizeErrorMsg("");
            }}
            onSizeGuideOpen={() => setSizeGuideOpen(true)}
            selectedColor={selectedColor}
            colorsForSize={colorsForSize}
            onSelectColor={(color) => {
              setSelectedColor(color);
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
