"use client";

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

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useRecentlyViewed } from "./useRecentlyViewed";

import { Product } from "@/lib/queries/products";
import { useServerTrack } from "@/components/tracking/hooks/useServerTrack";

export function useProductDetail(product: Product) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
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
  const { addProduct } = useRecentlyViewed(product.id);
  const { track } = useServerTrack();

  const category = product.categories;
  const wishlisted = isWishlisted(product.id);
  const variants = product.product_variants ?? [];

  const gender = (category?.gender ?? "") as string;
  const departmentSlug = category?.departments?.slug ?? "";

  const sizes = useMemo(() => {
    const order = ["S", "M", "L", "XL", "XXL"];
    const unique = [...new Set(variants.map((v) => v.size))];
    return unique.sort((a, b) => {
      const ai = order.indexOf(a);
      const bi = order.indexOf(b);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });
  }, [variants]);

  const colorsForSize = useMemo(() => {
    if (!selectedSize) return [];
    return variants.filter((v) => v.size === selectedSize);
  }, [variants, selectedSize]);

  const selectedVariant = useMemo(() => {
    if (!selectedSize || !selectedColor) return null;
    return (
      variants.find(
        (v) => v.size === selectedSize && v.color === selectedColor,
      ) ?? null
    );
  }, [variants, selectedSize, selectedColor]);

  const images = useMemo(() => {
    const base = product.images ?? [];
    if (selectedVariant?.image_url) {
      const rest = base.filter((img) => img !== selectedVariant.image_url);
      return [selectedVariant.image_url, ...rest];
    }
    return base;
  }, [product.images, selectedVariant]);

  const hasDiscount =
    product.discount_price !== null && product.discount_price < product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.price - product.discount_price!) / product.price) * 100,
      )
    : null;

  const totalStock = useMemo(
    () => variants.reduce((sum, v) => sum + v.stock, 0),
    [variants],
  );

  const getSizeStock = (size: string) =>
    variants
      .filter((v) => v.size === size)
      .reduce((sum, v) => sum + v.stock, 0);

  const getVariantStock = (size: string, color: string) =>
    variants.find((v) => v.size === size && v.color === color)?.stock ?? 0;

  const getCartQty = (size: string, color?: string) =>
    items
      .filter(
        (i) =>
          i.id === product.id &&
          i.size === size &&
          (color ? i.color === color : true),
      )
      .reduce((sum, i) => sum + i.quantity, 0);

  const handleSizeChange = useCallback((size: string) => {
    setSelectedSize(size);
    setSelectedColor(null);
  }, []);

  const handleColorChange = useCallback((color: string) => {
    setSelectedColor(color);
    setSelectedImage(0);
  }, []);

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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [product.id]);

  useEffect(() => {
    addProduct({
      id: product.id,
      name: product.name,
      price: product.price,
      discountPrice: product.discount_price ?? undefined,
      image: (product.images ?? [])[0] ?? "",
      slug: product.slug,
      department: departmentSlug,
      gender,
      category: category?.slug ?? "",
    });
  }, [product.id]);

  const showError = (msg: string) => {
    setSizeErrorMsg(msg);
    setTimeout(() => setSizeErrorMsg(""), 2500);
  };

  const validateForCart = (): boolean => {
    if (!selectedSize) {
      showError("Please select a size");
      return false;
    }
    if (!selectedColor) {
      showError("Please select a color");
      return false;
    }
    const available = getVariantStock(selectedSize, selectedColor);
    const inCart = getCartQty(selectedSize, selectedColor);
    if (inCart >= available) {
      showError(
        available === 0
          ? "This variant is out of stock"
          : `Only ${available} available — you already have ${inCart} in your cart`,
      );
      return false;
    }
    return true;
  };

  const buildCartItem = () => ({
    id: product.id,
    name: product.name,
    price: product.discount_price ?? product.price,
    image: (product.images ?? [])[0] ?? "",
    size: selectedSize!,
    color: selectedColor!,
    department: departmentSlug,
    gender,
    category: category?.slug ?? "",
    slug: product.slug,
    maxQty: getVariantStock(selectedSize!, selectedColor!),
    variantId: selectedVariant?.id ?? "",
  });

  const handleAddToCart = () => {
    if (!validateForCart()) return;
    const item = buildCartItem();
    addItem(item);

    track("AddToCart", {
      customData: {
        contentIds: [product.id],
        contentName: product.name,
        contentType: "product",
        value: item.price,
        currency: "BDT",
        contents: [
          {
            id: product.id,
            quantity: 1,
            itemPrice: item.price,
          },
        ],
      },
    });
  };

  const handleBuyNow = () => {
    if (!validateForCart()) return;
    const item = buildCartItem();
    addItem(item);

    track("AddToCart", {
      customData: {
        contentIds: [product.id],
        contentName: product.name,
        contentType: "product",
        value: item.price,
        currency: "BDT",
        contents: [
          {
            id: product.id,
            quantity: 1,
            itemPrice: item.price,
          },
        ],
      },
    });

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
        image: (product.images ?? [])[0] ?? "",
        department: departmentSlug,
        gender,
        category: category?.slug ?? "",
        slug: product.slug,
      });
    }
  };

  const toggleAccordion = (key: string) =>
    setOpenAccordion((prev) => (prev === key ? null : key));

  return {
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
    variants,
    sizes,
    colorsForSize,
    selectedVariant,
    hasDiscount,
    discountPercent,
    totalStock,
    getSizeStock,
    getVariantStock,
    getCartQty,
    handleSizeChange,
    handleColorChange,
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
  };
}
