import { Database } from "./database.types";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];
type DepartmentRow = Database["public"]["Tables"]["departments"]["Row"];
type VariantRow = Database["public"]["Tables"]["product_variants"]["Row"];

type CategoryJoin =
  | (Pick<CategoryRow, "name" | "slug" | "gender"> & {
      departments: Pick<DepartmentRow, "slug"> | null;
    })
  | null;

export type ProductVariant = Pick<
  VariantRow,
  "id" | "size" | "color" | "color_hex" | "stock" | "image_url"
>;

export type Product = Omit<ProductRow, "categories"> & {
  categories: CategoryJoin;
  product_variants?: ProductVariant[];
};
