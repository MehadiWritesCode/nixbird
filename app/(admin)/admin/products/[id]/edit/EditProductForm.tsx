"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import {
  AdminProduct,
  updateProduct,
  updateVariantStock,
  deleteVariant,
} from "@/lib/queries/admin";
import { Category, Department } from "@/lib/queries/categories";
import { ROUTES } from "@/constants/routes";
import ImageUpload from "@/components/admin/adminProductForrm/ImageUpload";

type Variant = {
  id: string;
  size: string;
  color: string;
  stock: number;
  image_url: string | null;
};

type Props = {
  product: AdminProduct;
  categories: Category[];
  departments: Department[];
};

export default function EditProductForm({
  product,
  categories,
  departments,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState(product.name);
  const [description, setDescription] = useState(product.description ?? "");
  const [price, setPrice] = useState(String(product.price));
  const [discountPrice, setDiscountPrice] = useState(
    String(product.discount_price ?? ""),
  );
  const [categoryId, setCategoryId] = useState(product.category_id ?? "");
  const [images, setImages] = useState<string[]>(product.images ?? []);
  const [isFeatured, setIsFeatured] = useState(product.is_featured ?? false);
  const [isActive, setIsActive] = useState(product.is_active ?? true);

  // UI-only filters — department → gender → category cascading
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>(
    () => {
      const cat = categories.find((c) => c.id === product.category_id);
      return cat?.department_id ?? "";
    },
  );
  const [selectedGender, setSelectedGender] = useState<"men" | "women">(() => {
    const cat = categories.find((c) => c.id === product.category_id);
    return (cat?.gender as "men" | "women") ?? "men";
  });

  // Filtered categories based on department + gender
  const filteredCategories = categories.filter(
    (c) =>
      c.department_id === selectedDepartmentId && c.gender === selectedGender,
  );

  // Variant state
  const [variants, setVariants] = useState<Variant[]>(
    product.product_variants ?? [],
  );
  const [editingVariant, setEditingVariant] = useState<{
    id: string;
    stock: number;
  } | null>(null);
  const [deletingVariantId, setDeletingVariantId] = useState<string | null>(
    null,
  );

  const handleUpdateStock = async (variantId: string, stock: number) => {
    const { error } = await updateVariantStock(variantId, stock);
    if (error) {
      alert("Failed to update stock");
      return;
    }
    setVariants((prev) =>
      prev.map((v) => (v.id === variantId ? { ...v, stock } : v)),
    );
    setEditingVariant(null);
  };

  const handleDeleteVariant = async (variantId: string, label: string) => {
    if (!confirm(`Delete variant "${label}"?`)) return;
    setDeletingVariantId(variantId);
    const { error } = await deleteVariant(variantId);
    if (error) {
      alert("Failed to delete variant");
    } else {
      setVariants((prev) => prev.filter((v) => v.id !== variantId));
    }
    setDeletingVariantId(null);
  };

  const groupedVariants = variants.reduce<Record<string, Variant[]>>(
    (acc, v) => {
      if (!acc[v.size]) acc[v.size] = [];
      acc[v.size].push(v);
      return acc;
    },
    {},
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price) return;
    if (images.length === 0) {
      setError("At least one image is required");
      return;
    }
    if (!categoryId) {
      setError("Please select a category");
      return;
    }

    setLoading(true);
    setError("");

    const { error } = await updateProduct(product.id, {
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      discount_price: discountPrice ? Number(discountPrice) : null,
      category_id: categoryId,
      // gender নেই — category থেকে implied
      images,
      is_featured: isFeatured,
      is_active: isActive,
    });

    if (error) {
      setError("Failed to update product");
      setLoading(false);
    } else {
      router.push(ROUTES.adminProducts);
      router.refresh();
    }
  };

  const labelClass =
    "text-[10px] tracking-[0.16em] uppercase text-stone-500 font-medium block mb-2";
  const inputClass =
    "w-full border border-stone-200 px-3 py-2.5 text-[13px] text-stone-700 outline-none focus:border-stone-400 transition-colors bg-white";

  return (
    <div className="p-6 lg:p-8 bg-white min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1">
            Edit
          </p>
          <h1
            className="text-[28px] font-light text-stone-800 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            {product.name}
          </h1>
        </div>
        <button
          onClick={() => router.back()}
          className="text-[11px] tracking-[0.12em] uppercase text-stone-400 hover:text-stone-700 transition-colors"
        >
          ← Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl flex flex-col gap-6">
        {/* Name */}
        <div className="bg-white border border-stone-200 p-6">
          <label className={labelClass}>Product Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={inputClass}
          />
        </div>

        {/* Description */}
        <div className="bg-white border border-stone-200 p-6">
          <label className={labelClass}>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className={`${inputClass} resize-none`}
          />
        </div>

        {/* Images */}
        <div className="bg-white border border-stone-200 p-6">
          <label className={labelClass}>Product Images *</label>
          <ImageUpload images={images} onChange={setImages} maxImages={6} />
        </div>

        {/* Price */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white border border-stone-200 p-6">
          <div>
            <label className={labelClass}>Price (৳) *</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              min={0}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Discount Price (৳)</label>
            <input
              type="number"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
              min={0}
              placeholder="Leave empty for no discount"
              className={inputClass}
            />
          </div>
        </div>

        {/* Department → Gender → Category cascading */}
        <div className="bg-white border border-stone-200 p-6 flex flex-col gap-4">
          <div>
            <label className={labelClass}>Department *</label>
            <select
              value={selectedDepartmentId}
              onChange={(e) => {
                setSelectedDepartmentId(e.target.value);
                setCategoryId("");
              }}
              className={inputClass}
            >
              <option value="">Select department</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Gender *</label>
            <select
              value={selectedGender}
              onChange={(e) => {
                setSelectedGender(e.target.value as "men" | "women");
                setCategoryId("");
              }}
              className={inputClass}
            >
              <option value="men">Men</option>
              <option value="women">Women</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Category *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              disabled={!selectedDepartmentId}
              className={inputClass}
            >
              <option value="">
                {selectedDepartmentId
                  ? "Select category"
                  : "Select department first"}
              </option>
              {filteredCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Variants */}
        <div className="bg-white border border-stone-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <label className={labelClass + " mb-0"}>Variants & Stock</label>
            <span className="text-[11px] text-stone-400">
              {variants.length} variant{variants.length !== 1 ? "s" : ""}
            </span>
          </div>

          {variants.length === 0 ? (
            <p className="text-[12px] text-stone-400 py-4 text-center">
              No variants yet. Add variants from the product detail page.
            </p>
          ) : (
            <div className="flex flex-col gap-5">
              {Object.entries(groupedVariants).map(([size, sizeVariants]) => (
                <div key={size}>
                  <p className="text-[10px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-2">
                    Size: {size}
                  </p>
                  <div className="flex flex-col gap-2 pl-2 border-l border-stone-100">
                    {sizeVariants.map((variant) => {
                      const label = `${size} / ${variant.color}`;
                      const isEditing = editingVariant?.id === variant.id;
                      const isDeleting = deletingVariantId === variant.id;

                      return (
                        <div
                          key={variant.id}
                          className="flex items-center gap-3 flex-wrap py-1.5"
                        >
                          <div className="flex items-center gap-2 w-32 shrink-0">
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                              style={{
                                backgroundColor: variant.color.toLowerCase(),
                              }}
                            />
                            <span className="text-[12px] text-stone-600 capitalize truncate">
                              {variant.color}
                            </span>
                          </div>

                          {isEditing ? (
                            <div className="flex items-center gap-2 flex-wrap">
                              <input
                                type="number"
                                min={0}
                                value={editingVariant.stock}
                                onChange={(e) =>
                                  setEditingVariant({
                                    ...editingVariant,
                                    stock: Number(e.target.value),
                                  })
                                }
                                className="w-20 border border-stone-200 px-2 py-1 text-[12px] outline-none focus:border-stone-400"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateStock(
                                    variant.id,
                                    editingVariant.stock,
                                  )
                                }
                                className="text-[11px] tracking-[0.08em] uppercase bg-stone-800 text-white px-3 py-1 hover:bg-black transition-colors"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingVariant(null)}
                                className="text-[11px] tracking-[0.08em] uppercase text-stone-400 hover:text-stone-700 transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-3">
                              <span
                                className={`text-[12px] font-medium w-16 ${
                                  variant.stock === 0
                                    ? "text-red-500"
                                    : variant.stock <= 5
                                      ? "text-amber-600"
                                      : "text-emerald-600"
                                }`}
                              >
                                {variant.stock} left
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingVariant({
                                    id: variant.id,
                                    stock: variant.stock,
                                  })
                                }
                                className="text-[11px] tracking-[0.08em] uppercase text-stone-400 hover:text-stone-700 transition-colors"
                              >
                                Edit stock
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteVariant(variant.id, label)
                                }
                                disabled={isDeleting}
                                className="text-[11px] tracking-[0.08em] uppercase text-stone-400 hover:text-red-500 transition-colors flex items-center gap-1 disabled:opacity-40"
                              >
                                <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                                Remove
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Toggles */}
        <div className="bg-white border border-stone-200 p-6">
          <label className={labelClass}>Settings</label>
          <div className="flex flex-col gap-4">
            {[
              {
                label: "Active",
                value: isActive,
                toggle: () => setIsActive((p) => !p),
              },
              {
                label: "Featured",
                value: isFeatured,
                toggle: () => setIsFeatured((p) => !p),
              },
            ].map(({ label, value, toggle }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-[13px] text-stone-600 tracking-wide">
                  {label}
                </span>
                <div
                  onClick={toggle}
                  className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                    value ? "bg-stone-800" : "bg-stone-200"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                      value ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 px-4 py-3">
            <p className="text-[12px] text-red-600 tracking-wide">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.16em] uppercase py-4 transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
          ) : (
            "Save Changes"
          )}
        </button>
      </form>
    </div>
  );
}
