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

import { useState, useMemo, useCallback } from "react";
import { ROUTES } from "@/constants/routes";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";
import { Product } from "@/types/product";
import { ImageColumn } from "../actionDrawer/ImageColumn";
import { OptionsColumn } from "../actionDrawer/OptionsColumn";
import { getUniqueSizes } from "../actionDrawer/utils";

export type ActionDrawerContentProps = {
  product: Product;
  hasDiscount: boolean;
  departmentSlug: string;
  gender: string;
  titleId: string;
  handleClose: () => void;
};

export default function ActionDrawerContent({
  product,
  hasDiscount,
  departmentSlug,
  gender,
  titleId,
  handleClose,
}: ActionDrawerContentProps) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [errorMsg, setErrorMsg] = useState("");
  const [added, setAdded] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);

  const { addItem, items } = useCartStore();
  const { addItem: addWishlist, removeItem, isWishlisted } = useWishlistStore();

  const isWishlistedNow = isWishlisted(product.id);
  const sizes = useMemo(() => getUniqueSizes(product), [product]);
  const images = product.images ?? [];

  const allUniqueColors = useMemo(
    () =>
      Array.from(
        new Map(
          (product.product_variants ?? []).map((v) => [
            v.color.toLowerCase(),
            v,
          ]),
        ).values(),
      ),
    [product],
  );

  const selectedVariant = useMemo(() => {
    if (!selectedSize || !selectedColor) return null;
    return (
      (product.product_variants ?? []).find(
        (v) => v.size === selectedSize && v.color === selectedColor,
      ) ?? null
    );
  }, [product, selectedSize, selectedColor]);

  const getCartQty = useCallback(
    (size: string, color: string) =>
      items
        .filter(
          (i) => i.id === product.id && i.size === size && i.color === color,
        )
        .reduce((s, i) => s + i.quantity, 0),
    [items, product.id],
  );

  const maxAllowed = useMemo(() => {
    if (!selectedVariant) return 10;
    const inCart = getCartQty(selectedSize!, selectedColor!);
    return Math.max(0, Math.min(selectedVariant.stock - inCart, 10));
  }, [selectedVariant, selectedSize, selectedColor, getCartQty]);

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(""), 2500);
  };

  const handleSizeChange = (size: string) => {
    setSelectedSize(size);
    setSelectedColor(null);
    setQuantity(1);
    setErrorMsg("");
  };

  const handleColorChange = (color: string) => {
    setSelectedColor(color);
    setQuantity(1);
    setErrorMsg("");
  };

  const handleAddToCart = useCallback(() => {
    if (!selectedSize) return showError("Please select a size");
    if (!selectedColor) return showError("Please select a color");
    if (maxAllowed === 0) {
      const inCart = getCartQty(selectedSize, selectedColor);
      return showError(
        selectedVariant?.stock === 0
          ? "Out of stock"
          : `Only ${selectedVariant?.stock} left — you have ${inCart} in your cart`,
      );
    }
    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        name: product.name,
        price: product.discount_price ?? product.price,
        image: images[0] ?? "",
        size: selectedSize,
        color: selectedColor,
        department: departmentSlug,
        gender,
        category: product.categories?.slug ?? "",
        slug: product.slug,
        maxQty: selectedVariant?.stock ?? 1,
        variantId: selectedVariant?.id ?? "",
      });
    }
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      handleClose();
    }, 900);
  }, [
    selectedSize,
    selectedColor,
    selectedVariant,
    quantity,
    maxAllowed,
    product,
    addItem,
    departmentSlug,
    gender,
    getCartQty,
    handleClose,
    images,
  ]);

  const handleToggleWishlist = useCallback(() => {
    if (isWishlistedNow) {
      removeItem(product.id);
    } else {
      addWishlist({
        id: product.id,
        name: product.name,
        price: product.price,
        image: images[0] ?? "",
        department: departmentSlug,
        gender,
        category: product.categories?.slug ?? "",
        slug: product.slug,
      });
    }
    setTimeout(() => handleClose(), 600);
  }, [
    isWishlistedNow,
    product,
    addWishlist,
    removeItem,
    departmentSlug,
    gender,
    handleClose,
    images,
  ]);

  const discountPct = hasDiscount
    ? Math.round(
        ((product.price - product.discount_price!) / product.price) * 100,
      )
    : 0;

  const productHref = ROUTES.product(
    departmentSlug,
    gender,
    product.categories?.slug ?? "uncategorized",
    product.slug,
  );

  const goToImage = (idx: number) => {
    setSlideDirection(idx > activeImageIndex ? 1 : -1);
    setActiveImageIndex(idx);
  };

  const prevImage = () => {
    const idx = activeImageIndex > 0 ? activeImageIndex - 1 : images.length - 1;
    setSlideDirection(-1);
    setActiveImageIndex(idx);
  };

  const nextImage = () => {
    const idx = activeImageIndex < images.length - 1 ? activeImageIndex + 1 : 0;
    setSlideDirection(1);
    setActiveImageIndex(idx);
  };

  return (
    <div className="flex flex-col md:flex-row w-full h-full bg-white overflow-y-auto md:overflow-hidden">
      <ImageColumn
        images={images}
        productName={product.name}
        activeImageIndex={activeImageIndex}
        slideDirection={slideDirection}
        isWishlisted={isWishlistedNow}
        onWishlistToggle={handleToggleWishlist}
        onGoToImage={goToImage}
        onNextImage={nextImage}
        onPrevImage={prevImage}
      />
      <OptionsColumn
        product={product}
        hasDiscount={hasDiscount}
        discountPct={discountPct}
        titleId={titleId}
        sizes={sizes}
        selectedSize={selectedSize}
        selectedColor={selectedColor}
        selectedVariant={selectedVariant}
        allUniqueColors={allUniqueColors}
        quantity={quantity}
        maxAllowed={maxAllowed}
        errorMsg={errorMsg}
        added={added}
        productHref={productHref}
        onSizeChange={handleSizeChange}
        onColorChange={handleColorChange}
        onIncrease={() => setQuantity((q) => Math.min(maxAllowed, q + 1))}
        onDecrease={() => setQuantity((q) => Math.max(1, q - 1))}
        onAddToCart={handleAddToCart}
        onClose={handleClose}
      />
    </div>
  );
}
