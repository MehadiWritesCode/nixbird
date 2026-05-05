"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ROUTES } from "@/constants/routes";
import { SIZES } from "@/constants/sizes";
import ImageUpload from "./ImageUpload";
import { Tables } from "@/types/database.types";
import SizeStockInput from "./SizeStockInput";

type Category = Pick<Tables<"categories">, "id" | "name" | "slug" | "gender">;
type Product = Tables<"products">;

type Props = {
  categories: Category[];
  product?: Product;
};

type FormData = {
  name: string;
  slug: string;
  description: string;
  price: string;
  discount_price: string;
  gender: "men" | "women";
  category_id: string;
  size_stock: Record<string, number>
  stock: string;
  is_active: boolean;
  is_featured: boolean;
  images: string[];
};

export default function ProductForm({ categories, product }: Props) {
  const isEdit = !!product;
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState<FormData>({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    price: product?.price?.toString() ?? "",
    discount_price: product?.discount_price?.toString() ?? "",
    gender: (product?.gender as "men" | "women") ?? "men",
    category_id: product?.category_id ?? "",
    size_stock: product?.size_stock as Record<string, number> ?? {},
    stock: product?.stock?.toString() ?? "0",
    is_active: product?.is_active ?? true,
    is_featured: product?.is_featured ?? false,
    images: product?.images ?? [],
  });

  const filteredCategories = categories.filter((c) => c.gender === form.gender);

  const generateSlug = (name: string) =>
    name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();

  const handleNameChange = (name: string) => {
    setForm((prev) => ({
      ...prev,
      name,
      slug: isEdit ? prev.slug : generateSlug(name),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validation
    if (!form.name.trim()) {
      setError("Name is required");
      setLoading(false);
      return;
    }
    if (!form.price || isNaN(Number(form.price))) {
      setError("Valid price is required");
      setLoading(false);
      return;
    }
    if (!form.category_id) {
      setError("Category is required");
      setLoading(false);
      return;
    }
    if (form.images.length === 0) {
      setError("At least one image is required");
      setLoading(false);
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      discount_price: form.discount_price ? Number(form.discount_price) : null,
      gender: form.gender,
      category_id: form.category_id,
      size_stock: form.size_stock,
      stock: Number(form.stock),
      is_active: form.is_active,
      is_featured: form.is_featured,
      images: form.images,
    };

    if (isEdit) {
      const { error } = await supabase
        .from("products")
        .update(payload)
        .eq("id", product.id);

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
    } else {
      const { error } = await supabase.from("products").insert(payload);

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
    }

    router.push(ROUTES.adminProducts);
    router.refresh();
  };

  return (
    <div className="p-6 lg:p-8 bg-stone-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => router.back()}
          className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        </button>
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 mb-1">
            {isEdit ? "Edit" : "New"} Product
          </p>
          <h1
            className="text-[28px] font-light text-stone-800 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            {isEdit ? product.name : "Add Product"}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6">
          {/* Left — Main Info */}
          <div className="flex flex-col gap-5">
            {/* Basic Info */}
            <div className="bg-white border border-stone-200 p-6">
              <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-5">
                Basic Information
              </h2>

              <div className="flex flex-col gap-4">
                {/* Name */}
                <div>
                  <label className="text-[10px] tracking-[0.14em] uppercase text-stone-500 block mb-1.5">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Black Oversized Tee"
                    required
                    className="w-full border border-stone-200 px-3 py-2.5 text-[13px] text-stone-700 outline-none focus:border-stone-400 transition-colors bg-white tracking-wide"
                  />
                </div>

                {/* Slug */}
                <div>
                  <label className="text-[10px] tracking-[0.14em] uppercase text-stone-500 block mb-1.5">
                    Slug *
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    placeholder="black-oversized-tee"
                    required
                    className="w-full border border-stone-200 px-3 py-2.5 text-[13px] text-stone-500 outline-none focus:border-stone-400 transition-colors bg-white font-mono"
                  />
                  <p className="text-[11px] text-stone-400 mt-1">
                    URL: /men/t-shirt/{form.slug || "slug"}
                  </p>
                </div>

                {/* Description */}
                <div>
                  <label className="text-[10px] tracking-[0.14em] uppercase text-stone-500 block mb-1.5">
                    Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Product description..."
                    rows={4}
                    className="w-full border border-stone-200 px-3 py-2.5 text-[13px] text-stone-700 outline-none focus:border-stone-400 transition-colors bg-white tracking-wide resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="bg-white border border-stone-200 p-6">
              <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-5">
                Product Images
              </h2>
              <ImageUpload
                images={form.images}
                onChange={(images) => setForm((prev) => ({ ...prev, images }))}
                maxImages={6}
              />
            </div>

            {/* Sizes */}
            {/* Sizes section replace করো */}
            <div className="bg-white border border-stone-200 p-6">
              <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-5">
                Sizes & Stock
              </h2>
              <SizeStockInput
                selectedSizes={Object.keys(form.size_stock)}
                sizeStocks={form.size_stock}
                onSizesChange={(sizes) => {
                  const updated: Record<string, number> = {};
                  sizes.forEach((s) => {
                    updated[s] = form.size_stock[s] ?? 0;
                  });
                  setForm((prev) => ({ ...prev, size_stocks: updated }));
                }}
                onStocksChange={(stocks) =>
                  setForm((prev) => ({ ...prev, size_stocks: stocks }))
                }
              />
            </div>
          </div>

          {/* Right — Sidebar */}
          <div className="flex flex-col gap-5">
            {/* Pricing */}
            <div className="bg-white border border-stone-200 p-6">
              <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-5">
                Pricing
              </h2>
              <div className="flex flex-col gap-4">
                <div>
                  <label className="text-[10px] tracking-[0.14em] uppercase text-stone-500 block mb-1.5">
                    Price (৳) *
                  </label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, price: e.target.value }))
                    }
                    placeholder="850"
                    min="0"
                    required
                    className="w-full border border-stone-200 px-3 py-2.5 text-[13px] text-stone-700 outline-none focus:border-stone-400 transition-colors bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] tracking-[0.14em] uppercase text-stone-500 block mb-1.5">
                    Discount Price (৳)
                  </label>
                  <input
                    type="number"
                    value={form.discount_price}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        discount_price: e.target.value,
                      }))
                    }
                    placeholder="Optional"
                    min="0"
                    className="w-full border border-stone-200 px-3 py-2.5 text-[13px] text-stone-700 outline-none focus:border-stone-400 transition-colors bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Organization */}
            <div className="bg-white border border-stone-200 p-6">
              <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-5">
                Organization
              </h2>
              <div className="flex flex-col gap-4">
                {/* Gender */}
                <div>
                  <label className="text-[10px] tracking-[0.14em] uppercase text-stone-500 block mb-1.5">
                    Gender *
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        gender: e.target.value as "men" | "women",
                        category_id: "",
                      }))
                    }
                    className="w-full border border-stone-200 px-3 py-2.5 text-[13px] text-stone-700 outline-none focus:border-stone-400 transition-colors bg-white"
                  >
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                  </select>
                </div>

                {/* Category */}
                <div>
                  <label className="text-[10px] tracking-[0.14em] uppercase text-stone-500 block mb-1.5">
                    Category *
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category_id: e.target.value,
                      }))
                    }
                    required
                    className="w-full border border-stone-200 px-3 py-2.5 text-[13px] text-stone-700 outline-none focus:border-stone-400 transition-colors bg-white"
                  >
                    <option value="">Select category</option>
                    {filteredCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Stock */}
                <div>
                  <label className="text-[10px] tracking-[0.14em] uppercase text-stone-500 block mb-1.5">
                    Stock
                  </label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, stock: e.target.value }))
                    }
                    min="0"
                    className="w-full border border-stone-200 px-3 py-2.5 text-[13px] text-stone-700 outline-none focus:border-stone-400 transition-colors bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Settings */}
            <div className="bg-white border border-stone-200 p-6">
              <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-5">
                Settings
              </h2>
              <div className="flex flex-col gap-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-[13px] text-stone-600 tracking-wide">
                    Active
                  </span>
                  <div
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        is_active: !prev.is_active,
                      }))
                    }
                    className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                      form.is_active ? "bg-stone-800" : "bg-stone-200"
                    }`}
                  >
                    <div
                      className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                        form.is_active ? "translate-x-5" : "translate-x-0.5"
                      }`}
                    />
                  </div>
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-[13px] text-stone-600 tracking-wide">
                    Featured
                  </span>
                  <div
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        is_featured: !prev.is_featured,
                      }))
                    }
                    className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                      form.is_featured ? "bg-stone-800" : "bg-stone-200"
                    }`}
                  >
                    <div
                      className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                        form.is_featured ? "translate-x-5" : "translate-x-0.5"
                      }`}
                    />
                  </div>
                </label>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 px-4 py-3">
                <p className="text-[12px] text-red-600 tracking-wide">
                  {error}
                </p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-stone-800 hover:bg-black text-white text-[11px] tracking-[0.16em] uppercase py-4 transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Add Product"
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
