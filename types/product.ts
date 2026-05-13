import { Database } from "./database.types";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];
type VariantRow = Database["public"]["Tables"]["product_variants"]["Row"];

type CategoryJoin = Pick<CategoryRow, "name" | "slug"> | null;

export type ProductVariant = Pick<
  VariantRow,
  "id" | "size" | "color" | "stock" | "image_url"
>;

export type Product = Omit<ProductRow, "categories"> & {
  categories: CategoryJoin;
  product_variants?: ProductVariant[];
};
