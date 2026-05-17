"use client";

import { useEffect } from "react";
import { Product } from "@/lib/queries/products";
import { useProductDetail } from "@/hooks/product-details/useProductDetail";
import { useServerTrack } from "@/hooks/ss-tracking/useServerTrack";
import ProductBreadcrumb from "../../ui/productDetails/ProductBreadcrumb";
import ProductImageGallery from "./ProductImageGallery";
import ProductInfo from "./ProductInfo";
import ImageZoomModal from "../../ui/productDetails/ImageZoomModal";
import SizeGuideDrawer from "../../ui/SizeguideDrawer";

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
  }, [product.id]);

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
