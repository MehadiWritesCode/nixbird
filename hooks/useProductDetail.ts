"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { Product } from "@/lib/queries/products";

export function useProductDetail(product: Product) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [openAccordion, setOpenAccordion] = useState<string | null>("details");
  const [sizeErrorMsg, setSizeErrorMsg] = useState("");
  const [zoomOpen, setZoomOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [sliderWidth, setSliderWidth] = useState(0);
  const sliderRef = useRef<HTMLDivElement | null>(null);

  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);
  const MIN_SWIPE_DISTANCE = 40;

  const router = useRouter();
  const { addItem, items } = useCartStore();
  const { addItem: addWishlist, removeItem, isWishlisted } = useWishlistStore();
  const { items: recentItems, addProduct } = useRecentlyViewed(product.id);

  const category = product.categories;
  const wishlisted = isWishlisted(product.id);
  const images = product.images ?? [];
  const sizeStock = (product.size_stock ?? {}) as Record<string, number>;

  const hasDiscount =
    product.discount_price !== null && product.discount_price < product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.price - product.discount_price!) / product.price) * 100,
      )
    : null;
  const totalStock = Object.values(sizeStock).reduce(
    (sum, qty) => sum + qty,
    0,
  );

  const getSizeStock = (size: string) => sizeStock[size] ?? 0;
  const getCartQty = (size: string) =>
    items
      .filter((i) => i.id === product.id && i.size === size)
      .reduce((sum, i) => sum + i.quantity, 0);

  // ─── Image navigation ────────────────────────────────────────────
  const handlePrev = useCallback(() => {
    setSelectedImage((i) => (i === 0 ? images.length - 1 : i - 1));
  }, [images.length]);

  const handleNext = useCallback(() => {
    setSelectedImage((i) => (i === images.length - 1 ? 0 : i + 1));
  }, [images.length]);

  useEffect(() => {
    if (!isAutoPlaying || images.length <= 1) return;
    autoPlayRef.current = setInterval(handleNext, 4000);
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [isAutoPlaying, handleNext, images.length]);

  useEffect(() => {
    if (!sliderRef.current) return;
    const ro = new ResizeObserver(() => {
      if (sliderRef.current) setSliderWidth(sliderRef.current.offsetWidth);
    });
    ro.observe(sliderRef.current);
    setSliderWidth(sliderRef.current.offsetWidth);
    return () => ro.disconnect();
  }, []);

  const pauseAutoPlay = () => setIsAutoPlaying(false);
  const resumeAutoPlay = () => setIsAutoPlaying(true);

  // ─── Touch handlers ───────────────────────────────────────────────
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = null;
    pauseAutoPlay();
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const onTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const distance = touchStartX.current - touchEndX.current;
    if (Math.abs(distance) >= MIN_SWIPE_DISTANCE) {
      distance > 0 ? handleNext() : handlePrev();
    }
    touchStartX.current = null;
    touchEndX.current = null;
    setTimeout(resumeAutoPlay, 6000);
  };

  // ─── Lifecycle ────────────────────────────────────────────────────
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [product.id]);

  useEffect(() => {
    addProduct({
      id: product.id,
      name: product.name,
      price: product.discount_price ?? product.price,
      image: images[0] ?? "",
      slug: product.slug,
      gender: product.gender,
      category: category?.slug ?? "",
    });
  }, [product.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Validation ───────────────────────────────────────────────────
  const showError = (msg: string) => {
    setSizeErrorMsg(msg);
    setTimeout(() => setSizeErrorMsg(""), 2500);
  };

  const validateForCart = (): boolean => {
    if (!selectedSize) {
      showError("Please select a size");
      return false;
    }
    const available = getSizeStock(selectedSize);
    const inCart = getCartQty(selectedSize);
    if (inCart >= available) {
      showError(
        available === 0
          ? "This size is out of stock"
          : `Only ${available} available — you already have ${inCart} in your cart`,
      );
      return false;
    }
    return true;
  };

  // ─── Cart / Wishlist ──────────────────────────────────────────────
  const buildCartItem = () => ({
    id: product.id,
    name: product.name,
    price: product.discount_price ?? product.price,
    image: images[0] ?? "",
    size: selectedSize!,
    gender: product.gender,
    category: category?.slug ?? "",
    slug: product.slug,
    maxQty: getSizeStock(selectedSize ?? ""),
  });

  const handleAddToCart = () => {
    if (!validateForCart()) return;
    addItem(buildCartItem());
  };

  const handleBuyNow = () => {
    if (!validateForCart()) return;
    addItem(buildCartItem());
    router.push(ROUTES.checkout);
  };

  const toggleWishlist = () => {
    if (wishlisted) {
      removeItem(product.id);
    } else {
      addWishlist({
        id: product.id,
        name: product.name,
        price: product.discount_price ?? product.price,
        image: images[0] ?? "",
        gender: product.gender,
        category: category?.slug ?? "",
        slug: product.slug,
      });
    }
  };

  const toggleAccordion = (key: string) =>
    setOpenAccordion((prev) => (prev === key ? null : key));

  return {
    // state
    selectedSize,
    setSelectedSize,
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
    // computed
    category,
    wishlisted,
    images,
    sizeStock,
    hasDiscount,
    discountPercent,
    totalStock,
    recentItems,
    // helpers
    getSizeStock,
    getCartQty,
    // image nav
    handlePrev,
    handleNext,
    pauseAutoPlay,
    resumeAutoPlay,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    // actions
    handleAddToCart,
    handleBuyNow,
    toggleWishlist,
    toggleAccordion,
  };
}
