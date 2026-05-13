"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ROUTES } from "@/constants/routes";
import ImageUpload from "./ImageUpload";
import { Tables } from "@/types/database.types";

type Category = Pick<Tables<"categories">, "id" | "name" | "slug" | "gender">;
type Product = Tables<"products">;

type Props = {
  categories: Category[];
  product?: Product;
};

type Variant = {
  size: string;
  color: string;
  stock: number;
  image_url: string;
};

type FormData = {
  name: string;
  slug: string;
  description: string;
  price: string;
  discount_price: string;
  gender: "men" | "women";
  category_id: string;
  is_active: boolean;
  is_featured: boolean;
  images: string[];
  variants: Variant[];
};

const SIZES = ["S", "M", "L", "XL", "XXL"];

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
    is_active: product?.is_active ?? true,
    is_featured: product?.is_featured ?? false,
    images: product?.images ?? [],
    variants: [],
  });

  // Edit mode এ existing variants fetch
  useEffect(() => {
    if (!isEdit || !product?.id) return;

    const fetchVariants = async () => {
      const { data, error } = await supabase
        .from("product_variants")
        .select("size, color, stock, image_url")
        .eq("product_id", product.id);

      if (!error && data) {
        setForm((prev) => ({
          ...prev,
          variants: data.map((v) => ({
            size: v.size,
            color: v.color,
            stock: v.stock,
            image_url: v.image_url ?? "",
          })),
        }));
      }
    };

    fetchVariants();
  }, [isEdit, product?.id]);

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

  // Variant helpers
  const addVariant = (size: string) => {
    setForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        { size, color: "", stock: 0, image_url: "" },
      ],
    }));
  };

  const removeVariant = (index: number) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  const updateVariant = (index: number, fields: Partial<Variant>) => {
    setForm((prev) => {
      const updated = [...prev.variants];
      updated[index] = { ...updated[index], ...fields };
      return { ...prev, variants: updated };
    });
  };

  const toggleSize = (size: string) => {
    const hasSize = form.variants.some((v) => v.size === size);
    if (hasSize) {
      setForm((prev) => ({
        ...prev,
        variants: prev.variants.filter((v) => v.size !== size),
      }));
    } else {
      addVariant(size);
    }
  };

  // Variant এর color specific image upload
  const handleVariantImageUpload = async (index: number, file: File) => {
    const ext = file.name.split(".").pop();
    const fileName = `variants/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("products")
      .upload(fileName, file, { upsert: true });

    if (uploadError) {
      setError("Image upload failed: " + uploadError.message);
      return;
    }

    const { data } = supabase.storage.from("products").getPublicUrl(fileName);
    updateVariant(index, { image_url: data.publicUrl });
  };

  const totalStock = form.variants.reduce((a, b) => a + b.stock, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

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
    if (form.variants.length === 0) {
      setError("At least one size/color variant is required");
      setLoading(false);
      return;
    }
    if (form.variants.some((v) => !v.color.trim())) {
      setError("All variants must have a color");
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
      is_active: form.is_active,
      is_featured: form.is_featured,
      images: form.images,
    };

    if (isEdit) {
      const { error: updateError } = await supabase
        .from("products")
        .update(payload)
        .eq("id", product.id);

      if (updateError) {
        setError(updateError.message);
        setLoading(false);
        return;
      }

      await supabase
        .from("product_variants")
        .delete()
        .eq("product_id", product.id);
      const { error: variantError } = await supabase
        .from("product_variants")
        .insert(
          form.variants.map((v) => ({
            product_id: product.id,
            size: v.size,
            color: v.color.trim(),
            stock: v.stock,
            image_url: v.image_url || null,
          })),
        );
      if (variantError) {
        setError(variantError.message);
        setLoading(false);
        return;
      }
    } else {
      const { data, error: insertError } = await supabase
        .from("products")
        .insert(payload)
        .select()
        .single();

      if (insertError) {
        setError(insertError.message);
        setLoading(false);
        return;
      }

      const { error: variantError } = await supabase
        .from("product_variants")
        .insert(
          form.variants.map((v) => ({
            product_id: data.id,
            size: v.size,
            color: v.color.trim(),
            stock: v.stock,
            image_url: v.image_url || null,
          })),
        );
      if (variantError) {
        setError(variantError.message);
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
          {/* Left */}
          <div className="flex flex-col gap-5">
            {/* Basic Info */}
            <div className="bg-white border border-stone-200 p-6">
              <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-5">
                Basic Information
              </h2>
              <div className="flex flex-col gap-4">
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
                    URL: /{form.gender}/
                    {form.category_id
                      ? filteredCategories.find(
                          (c) => c.id === form.category_id,
                        )?.slug
                      : "category"}
                    /{form.slug || "slug"}
                  </p>
                </div>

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

            {/* Images — Main Gallery */}
            <div className="bg-white border border-stone-200 p-6">
              <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-1.5">
                Product Images
              </h2>
              <p className="text-[11px] text-stone-400 mb-5">
                Main gallery — সব colors এর images এখানে দিন।
              </p>
              <ImageUpload
                images={form.images}
                onChange={(images) => setForm((prev) => ({ ...prev, images }))}
                maxImages={10}
              />
            </div>

            {/* Sizes & Stock */}
            <div className="bg-white border border-stone-200 p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium">
                  Sizes & Stock
                </h2>
                {totalStock > 0 && (
                  <span className="text-[11px] text-emerald-600 tracking-wide">
                    Total: {totalStock} units
                  </span>
                )}
              </div>

              {/* Size toggle buttons */}
              <div className="flex gap-2 mb-5 flex-wrap">
                {SIZES.map((size) => {
                  const hasSize = form.variants.some((v) => v.size === size);
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => toggleSize(size)}
                      className={`px-4 py-2 text-[11px] tracking-widest border transition-colors ${
                        hasSize
                          ? "bg-stone-800 text-white border-stone-800"
                          : "bg-white text-stone-500 border-stone-200 hover:border-stone-400"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              {/* Per size → color + stock + image rows */}
              <div className="flex flex-col gap-4">
                {SIZES.filter((size) =>
                  form.variants.some((v) => v.size === size),
                ).map((size) => {
                  const sizeVariants = form.variants
                    .map((v, i) => ({ ...v, index: i }))
                    .filter((v) => v.size === size);

                  return (
                    <div key={size} className="border border-stone-100 p-4">
                      <p className="text-[11px] tracking-[0.14em] uppercase text-stone-500 mb-3">
                        Size {size}
                      </p>

                      {/* Column headers */}
                      <div className="grid grid-cols-[1fr_80px_100px_24px] gap-2 mb-2 px-0.5">
                        <p className="text-[10px] text-stone-400 tracking-wide">
                          Color
                        </p>
                        <p className="text-[10px] text-stone-400 tracking-wide">
                          Stock
                        </p>
                        <p className="text-[10px] text-stone-400 tracking-wide">
                          Color Image
                        </p>
                        <span />
                      </div>

                      <div className="flex flex-col gap-2 mb-3">
                        {sizeVariants.map((v) => (
                          <div
                            key={v.index}
                            className="grid grid-cols-[1fr_80px_100px_24px] gap-2 items-center"
                          >
                            {/* Color name */}
                            <input
                              type="text"
                              value={v.color}
                              onChange={(e) =>
                                updateVariant(v.index, {
                                  color: e.target.value,
                                })
                              }
                              placeholder="e.g. Red"
                              className="border border-stone-200 px-3 py-2 text-[12px] text-stone-700 outline-none focus:border-stone-400 bg-white tracking-wide"
                            />

                            {/* Stock */}
                            <input
                              type="number"
                              value={v.stock}
                              onChange={(e) =>
                                updateVariant(v.index, {
                                  stock: Number(e.target.value),
                                })
                              }
                              placeholder="0"
                              min="0"
                              className="border border-stone-200 px-3 py-2 text-[12px] text-stone-700 outline-none focus:border-stone-400 bg-white"
                            />

                            {/* Color specific image */}
                            {v.image_url ? (
                              <div className="relative w-10 h-10">
                                <img
                                  src={v.image_url}
                                  alt={v.color}
                                  className="w-10 h-10 object-cover border border-stone-200"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateVariant(v.index, { image_url: "" })
                                  }
                                  className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-400 hover:bg-red-500 text-white rounded-full text-[10px] flex items-center justify-center transition-colors"
                                >
                                  ×
                                </button>
                              </div>
                            ) : (
                              <label className="border border-dashed border-stone-200 py-2 text-[10px] text-stone-400 hover:border-stone-400 hover:text-stone-500 cursor-pointer transition-colors text-center">
                                + Image
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file)
                                      handleVariantImageUpload(v.index, file);
                                  }}
                                />
                              </label>
                            )}

                            {/* Remove variant */}
                            <button
                              type="button"
                              onClick={() => removeVariant(v.index)}
                              className="text-stone-300 hover:text-red-400 transition-colors text-xl leading-none justify-self-center"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => addVariant(size)}
                        className="text-[11px] text-stone-400 hover:text-stone-600 tracking-wide transition-colors"
                      >
                        + Add Color
                      </button>
                    </div>
                  );
                })}
              </div>

              {form.variants.length === 0 && (
                <p className="text-[11px] text-stone-400 mt-2">
                  Select a size to add colors and stock.
                </p>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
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
              </div>
            </div>

            {/* Settings */}
            <div className="bg-white border border-stone-200 p-6">
              <h2 className="text-[11px] tracking-[0.14em] uppercase text-stone-500 font-medium mb-5">
                Settings
              </h2>
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[13px] text-stone-600 tracking-wide">
                      Active
                    </p>
                    <p className="text-[11px] text-stone-400">
                      Visible on store
                    </p>
                  </div>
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
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[13px] text-stone-600 tracking-wide">
                      Featured
                    </p>
                    <p className="text-[11px] text-stone-400">
                      Show in homepage
                    </p>
                  </div>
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
                </div>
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
