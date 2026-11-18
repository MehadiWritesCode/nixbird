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

type Props = {
  sizes: string[];
  selectedSize: string | null;
  sizeErrorMsg: string;
  getSizeStock: (size: string) => number;
  getCartQty: (size: string) => number;
  onSelect: (size: string) => void;
  onSizeGuideOpen: () => void;
};

export default function SizeSelector({
  sizes,
  selectedSize,
  sizeErrorMsg,
  getSizeStock,
  getCartQty,
  onSelect,
  onSizeGuideOpen,
}: Props) {
  return (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] tracking-[0.16em] uppercase text-stone-700 font-medium">
          Size{" "}
          {selectedSize && (
            <span className="normal-case tracking-normal font-normal">
              {" "}
              — {selectedSize}{" "}
              {getSizeStock(selectedSize) === 0 ? (
                <span className="text-red-400">· Out of stock</span>
              ) : getSizeStock(selectedSize) <= 3 ? (
                <span className="text-red-400">
                  · Only {getSizeStock(selectedSize)} left!
                </span>
              ) : getSizeStock(selectedSize) <= 5 ? (
                <span className="text-amber-500">
                  · {getSizeStock(selectedSize)} left
                </span>
              ) : (
                <span className="text-stone-400">
                  · {getSizeStock(selectedSize)} in stock
                </span>
              )}
            </span>
          )}
        </span>
        <button
          onClick={onSizeGuideOpen}
          className="text-[11px] text-stone-400 hover:text-stone-700 transition-colors underline underline-offset-2"
        >
          Size guide
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {sizes.map((size) => {
          const qty = getSizeStock(size);
          const inCart = getCartQty(size);
          const outOfStock = qty === 0;
          const cartFull = inCart >= qty && qty > 0;
          const lowStock = qty > 0 && qty <= 5;
          const criticalStock = qty > 0 && qty <= 3;

          return (
            <div key={size} className="relative group">
              <button
                onClick={() => {
                  if (outOfStock) return;
                  if (selectedSize === size) {
                    onSelect("");
                  } else {
                    onSelect(size);
                  }
                }}
                disabled={outOfStock}
                className={`relative min-w-[48px] h-12 px-3 border text-[12px] tracking-wide transition-all duration-150 ${
                  outOfStock
                    ? "border-stone-100 text-stone-300 cursor-not-allowed bg-white"
                    : selectedSize === size
                      ? "bg-stone-800 text-white border-stone-800"
                      : cartFull
                        ? "border-stone-200 text-stone-300 bg-white cursor-not-allowed"
                        : "border-stone-200 text-stone-500 hover:border-stone-500 hover:text-stone-800 bg-white"
                }`}
              >
                {size}
                {outOfStock && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-full h-px bg-stone-200 absolute rotate-45" />
                  </span>
                )}
                {lowStock && !outOfStock && (
                  <span
                    className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${
                      criticalStock ? "bg-red-400" : "bg-amber-400"
                    }`}
                  />
                )}
              </button>

              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-10">
                <div
                  className={`text-[10px] tracking-wide whitespace-nowrap px-2 py-1 rounded text-white ${
                    outOfStock
                      ? "bg-stone-400"
                      : cartFull
                        ? "bg-stone-500"
                        : criticalStock
                          ? "bg-red-500"
                          : lowStock
                            ? "bg-amber-500"
                            : "bg-stone-700"
                  }`}
                >
                  {outOfStock
                    ? "Out of stock"
                    : cartFull
                      ? `Max ${qty} in cart`
                      : inCart > 0
                        ? `${qty - inCart} more available`
                        : `${qty} left`}
                </div>
                <div
                  className={`w-1.5 h-1.5 rotate-45 mx-auto -mt-1 ${
                    outOfStock
                      ? "bg-stone-400"
                      : cartFull
                        ? "bg-stone-500"
                        : criticalStock
                          ? "bg-red-500"
                          : lowStock
                            ? "bg-amber-500"
                            : "bg-stone-700"
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {sizeErrorMsg && (
        <p className="text-[12px] text-red-500 mt-2 tracking-wide">
          {sizeErrorMsg}
        </p>
      )}
    </div>
  );
}
