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

import { Product } from "@/types/product";
import { ColorSwatch } from "./ColorSwatch";
import { getColorsForSize } from "./utils";

export function ColorSelector({
  product,
  selectedSize,
  selectedColor,
  onColorChange,
  allUniqueColors,
}: {
  product: Product;
  selectedSize: string | null;
  selectedColor: string | null;
  onColorChange: (color: string) => void;
  allUniqueColors: NonNullable<Product["product_variants"]>;
}) {
  const colorsForSize = selectedSize
    ? getColorsForSize(product, selectedSize)
    : [];

  return (
    <div>
      <p
        className="text-[12px] tracking-[0.12em] uppercase text-black mb-1"
        style={{ fontWeight: 400 }}
      >
        Color
        {selectedColor && (
          <span className="ml-2 normal-case tracking-normal text-black/50">
            {selectedColor}
          </span>
        )}
      </p>

      {!selectedSize ? (
        <div className="flex flex-wrap gap-2 mt-3">
          {allUniqueColors.map((variant) => (
            <ColorSwatch
              key={variant.color}
              color={variant.color}
              color_hex={variant.color_hex}
              dimmed
            />
          ))}
          <p className="w-full text-[12px] text-black/40 mt-1">
            Select a size first
          </p>
        </div>
      ) : colorsForSize.length === 0 ? (
        <p className="text-[12px] text-black/40 mt-3">No colors available</p>
      ) : (
        <div className="flex flex-wrap gap-2 mt-3">
          {colorsForSize.map((variant) => (
            <ColorSwatch
              key={variant.id}
              color={variant.color}
              color_hex={variant.color_hex}
              isSelected={selectedColor === variant.color}
              outOfStock={variant.stock === 0}
              disabled={variant.stock === 0}
              onClick={() => onColorChange(variant.color)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
