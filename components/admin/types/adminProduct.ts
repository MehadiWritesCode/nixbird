import { AdminProduct } from "@/lib/queries/admin";

export type Variant = {
  id: string;
  size: string;
  color: string;
  stock: number;
  image_url: string | null;
};

export type EditingVariant = { variantId: string; qty: number } | null;

export type Props = { products: AdminProduct[] };

export type ProductHandlers = {
  editingVariant: EditingVariant;
  setEditingVariant: (v: EditingVariant) => void;
  handleDeleteVariant: (
    productId: string,
    variantId: string,
    label: string,
  ) => void;
  handleUpdateVariantStock: (
    productId: string,
    variantId: string,
    qty: number,
  ) => void;
  handleToggleActive: (id: string, current: boolean) => void;
  handleDelete: (id: string, name: string) => void;
  copiedId: string | null;
  copyToClipboard: (id: string) => void;
  togglingId: string | null;
  deletingId: string | null;
  expandedId: string | null;
  setExpandedId: (id: string | null) => void;
};
