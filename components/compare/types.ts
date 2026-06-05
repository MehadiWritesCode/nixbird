export type ProductVariant = {
  id: string;
  size: string;
  color: string;
  color_hex: string | null;
  stock: number;
};

export type SearchProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  discount_price: number | null;
  images: string[] | null;
  categories: { id: string; name: string; slug: string } | null;
  product_variants: ProductVariant[] | null;
  description: string | null;
  is_featured: boolean | null;
  sold_count: number;
};

export type FullProduct = SearchProduct & {
  total_stock: number;
};
