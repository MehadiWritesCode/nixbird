import type { FullProduct } from "./types";
import {
  formatPrice,
  effectivePrice,
  savingsAmount,
  savingsPct,
  getAvailableSizes,
  getTotalStock,
  priceWinner,
  stockWinner,
  sizeWinner,
  colorWinner,
  soldWinner,
} from "./helpers";
import { SizeChips, ColorDots } from "./Ui";
import { CompareRow } from "./CompareRow";

type Props = {
  a: FullProduct;
  b: FullProduct;
};

export function CompareMetrics({ a, b }: Props) {
  return (
    <>
      {/* Price */}
      <CompareRow
        label="Price"
        highlight
        winner={priceWinner(a, b)}
        a={
          <div className="flex items-baseline gap-1 sm:gap-1.5 flex-wrap">
            <span className="font-bold">{formatPrice(effectivePrice(a))}</span>
            {a.discount_price && (
              <span className="text-[10px] text-black/35 line-through">
                {formatPrice(a.price)}
              </span>
            )}
          </div>
        }
        b={
          <div className="flex items-baseline gap-1 sm:gap-1.5 flex-wrap">
            <span className="font-bold">{formatPrice(effectivePrice(b))}</span>
            {b.discount_price && (
              <span className="text-[10px] text-black/35 line-through">
                {formatPrice(b.price)}
              </span>
            )}
          </div>
        }
      />

      {/* You Save */}
      <CompareRow
        label="You Save"
        a={
          savingsAmount(a) > 0 ? (
            <span className="font-semibold">
              {formatPrice(savingsAmount(a))} ({savingsPct(a)}%)
            </span>
          ) : (
            <span className="text-black/30">No discount</span>
          )
        }
        b={
          savingsAmount(b) > 0 ? (
            <span className="font-semibold">
              {formatPrice(savingsAmount(b))} ({savingsPct(b)}%)
            </span>
          ) : (
            <span className="text-black/30">No discount</span>
          )
        }
      />

      {/* Category */}
      <CompareRow
        label="Category"
        highlight
        a={<span className="text-black/65">{a.categories?.name ?? "—"}</span>}
        b={<span className="text-black/65">{b.categories?.name ?? "—"}</span>}
      />

      {/* Available Sizes */}
      <CompareRow
        label="Available Sizes"
        winner={sizeWinner(a, b)}
        a={<SizeChips sizes={getAvailableSizes(a)} />}
        b={<SizeChips sizes={getAvailableSizes(b)} />}
      />

      {/* Color Options */}
      <CompareRow
        label="Color Options"
        highlight
        winner={colorWinner(a, b)}
        a={<ColorDots product={a} />}
        b={<ColorDots product={b} />}
      />

      {/* Stock */}
      <CompareRow
        label="Stock"
        winner={stockWinner(a, b)}
        a={<StockCell product={a} />}
        b={<StockCell product={b} />}
      />

      {/* Total Sold */}
      <CompareRow
        label="Total Sold"
        highlight
        winner={soldWinner(a, b)}
        a={<SoldCell product={a} />}
        b={<SoldCell product={b} />}
      />
    </>
  );
}

// ── Local cell helpers ────────────────────────────────────────────────────────

function StockCell({ product }: { product: FullProduct }) {
  const stock = getTotalStock(product);
  return (
    <div className="flex items-center gap-1.5">
      <span
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
          stock > 0 ? "bg-black" : "bg-black/15"
        }`}
      />
      <span className={stock === 0 ? "text-black/30" : "font-semibold"}>
        {stock > 0 ? `${stock} units` : "Out of stock"}
      </span>
    </div>
  );
}

function SoldCell({ product }: { product: FullProduct }) {
  return (
    <div className="flex items-center gap-1.5">
      <StarIcon />
      <span
        className={product.sold_count === 0 ? "text-black/30" : "font-semibold"}
      >
        {product.sold_count > 0 ? `${product.sold_count} sold` : "No sales yet"}
      </span>
    </div>
  );
}

function StarIcon() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      className="shrink-0"
    >
      <path
        d="M5 1L6.18 3.82L9.51 4.09L7.14 6.12L7.9 9.37L5 7.6L2.1 9.37L2.86 6.12L0.49 4.09L3.82 3.82L5 1Z"
        fill="currentColor"
        className="text-black/60"
      />
    </svg>
  );
}
