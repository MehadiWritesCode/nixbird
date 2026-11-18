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
import { getSizeStock } from "./utils";

export function SizeSelector({
  product,
  sizes,
  selectedSize,
  onSizeChange,
}: {
  product: Product;
  sizes: string[];
  selectedSize: string | null;
  onSizeChange: (size: string) => void;
}) {
  return (
    <div>
      <p
        className="text-[12px] tracking-[0.12em] uppercase text-black mb-3"
        style={{ fontWeight: 400 }}
      >
        Size
      </p>
      <div className="flex flex-wrap gap-2">
        {sizes.map((size) => {
          const stock = getSizeStock(product, size);
          const isSelected = selectedSize === size;
          const outOfStock = stock === 0;
          return (
            <button
              key={size}
              disabled={outOfStock}
              onClick={() => onSizeChange(size)}
              className="transition-all duration-150"
              style={{
                minWidth: 44,
                height: 38,
                padding: "0 10px",
                fontSize: 13,
                fontWeight: 400,
                letterSpacing: "0.01em",
                border: isSelected
                  ? "1.5px solid #000"
                  : "1px solid rgba(0,0,0,0.2)",
                background: isSelected ? "#000" : "#fff",
                color: isSelected
                  ? "#fff"
                  : outOfStock
                    ? "rgba(0,0,0,0.2)"
                    : "#000",
                cursor: outOfStock ? "not-allowed" : "pointer",
                textDecoration: outOfStock ? "line-through" : "none",
              }}
            >
              {size}
            </button>
          );
        })}
      </div>
    </div>
  );
}
