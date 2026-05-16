import type { Product } from "@/lib/queries/products";
import type { SortKey } from "@/types/searchTypes";

export function sortProducts(products: Product[], key: SortKey): Product[] {
  const arr = [...products];
  switch (key) {
    case "price_asc":
      return arr.sort(
        (a, b) => (a.discount_price ?? a.price) - (b.discount_price ?? b.price),
      );
    case "price_desc":
      return arr.sort(
        (a, b) => (b.discount_price ?? b.price) - (a.discount_price ?? a.price),
      );
    case "newest":
      return arr.sort(
        (a, b) =>
          new Date(b.created_at ?? 0).getTime() -
          new Date(a.created_at ?? 0).getTime(),
      );
    default:
      return arr;
  }
}
