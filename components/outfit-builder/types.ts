import type { Tables } from "@/types/database.types";

export type OutfitProduct = Pick<
  Tables<"products">,
  "id" | "name" | "slug" | "price" | "discount_price" | "images"
> & {
  categories: Pick<Tables<"categories">, "id" | "name" | "slug"> | null;
};

export type CanvasItem = {
  uid: string;
  product: OutfitProduct;
  x: number;
  y: number;
  w: number;
  h: number;
  zIndex: number;
};

export type SavedOutfit = {
  id: string;
  name: string;
  items: CanvasItem[];
  createdAt: string;
};
